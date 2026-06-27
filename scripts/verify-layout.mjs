import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const DEFAULT_CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const VIEWPORTS = [
  { width: 375, height: 900, mobile: true },
  { width: 768, height: 900, mobile: false },
  { width: 1024, height: 900, mobile: false },
  { width: 1440, height: 900, mobile: false }
]

const targetUrl = process.env.LAYOUT_CHECK_URL ?? process.argv[2] ?? 'http://127.0.0.1:4173/'
const chromeBin = process.env.CHROME_BIN ?? DEFAULT_CHROME_BIN

class CdpClient {
  constructor(webSocketUrl) {
    this.nextId = 1
    this.pending = new Map()
    this.events = new Map()
    this.socket = new WebSocket(webSocketUrl)
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true })
      this.socket.addEventListener('error', reject, { once: true })
    })

    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data)

      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id)
        this.pending.delete(message.id)

        if (message.error) {
          reject(new Error(message.error.message))
          return
        }

        resolve(message.result)
        return
      }

      const listeners = this.events.get(message.method) ?? []
      listeners.forEach((listener) => listener(message.params))
    })
  }

  once(method) {
    return new Promise((resolve) => {
      const listeners = this.events.get(method) ?? []

      const listener = (params) => {
        this.events.set(
          method,
          (this.events.get(method) ?? []).filter((existing) => existing !== listener)
        )
        resolve(params)
      }

      this.events.set(method, [...listeners, listener])
    })
  }

  send(method, params = {}) {
    const id = this.nextId++

    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  close() {
    this.socket.close()
  }
}

async function launchChrome() {
  const profileDir = await mkdtemp(join(tmpdir(), 'editorial-layout-chrome-'))
  const args = [
    '--headless=new',
    '--disable-background-networking',
    '--disable-default-apps',
    '--disable-gpu',
    '--disable-sync',
    '--metrics-recording-only',
    '--no-first-run',
    '--remote-debugging-port=0',
    `--user-data-dir=${profileDir}`,
    'about:blank'
  ]

  const chrome = spawn(chromeBin, args, {
    stdio: ['ignore', 'ignore', 'pipe']
  })

  const webSocketUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for Chrome DevTools endpoint')), 10000)

    chrome.stderr.on('data', (chunk) => {
      const output = chunk.toString()
      const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/)

      if (match) {
        clearTimeout(timer)
        resolve(match[1])
      }
    })

    chrome.on('error', reject)
    chrome.on('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Chrome exited before DevTools was ready with code ${code}`))
      }
    })
  })

  return {
    chrome,
    profileDir,
    webSocketUrl,
    async cleanup() {
      chrome.kill('SIGTERM')
      await delay(250)
      await rm(profileDir, { force: true, recursive: true })
    }
  }
}

async function openPage(browserWebSocketUrl) {
  const browser = new CdpClient(browserWebSocketUrl)
  await browser.open()

  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' })
  const pageWebSocketUrl = browserWebSocketUrl.replace(/\/devtools\/browser\/.+$/, `/devtools/page/${targetId}`)
  const page = new CdpClient(pageWebSocketUrl)
  await page.open()
  await page.send('Page.enable')
  await page.send('Runtime.enable')
  await page.send('DOM.enable')

  return { browser, page }
}

async function navigate(page, url) {
  const loaded = page.once('Page.loadEventFired')
  await page.send('Page.navigate', { url })
  await loaded
  await delay(200)
}

async function evaluate(page, expression) {
  const result = await page.send('Runtime.evaluate', {
    expression,
    returnByValue: true
  })

  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text)
  }

  return result.result.value
}

async function pressTab(page) {
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9
  })
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9
  })
}

async function collectTabStops(page) {
  const focusableCount = await evaluate(
    page,
    `(() => document.querySelectorAll('a[href], button:not([disabled])').length)()`
  )
  const tabStops = []

  for (let index = 0; index < focusableCount; index += 1) {
    await pressTab(page)
    tabStops.push(
      await evaluate(
        page,
        `(() => {
          const element = document.activeElement

          return {
            href: element?.getAttribute('href') ?? '',
            label: element?.getAttribute('aria-label') || element?.textContent?.trim() || '',
            tag: element?.tagName.toLowerCase()
          }
        })()`
      )
    )
  }

  return tabStops
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

async function checkViewport(page, viewport) {
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile
  })

  await navigate(page, targetUrl)

  const beforeScroll = await evaluate(
    page,
    `(() => {
      const main = document.querySelector('main')
      const article = document.querySelector('article')
      const aside = document.querySelector('aside')
      const sidebar = aside?.firstElementChild
      const articleRect = article.getBoundingClientRect()
      const asideRect = aside.getBoundingClientRect()
      const sidebarStyle = getComputedStyle(sidebar)

      return {
        articleBeforeSidebar: (article.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
        articleBottom: articleRect.bottom,
        asideTop: asideRect.top,
        clientWidth: document.documentElement.clientWidth,
        gridTemplateColumns: getComputedStyle(main).gridTemplateColumns,
        mainDisplay: getComputedStyle(main).display,
        resources: performance.getEntriesByType('resource').map((entry) => entry.name),
        scrollWidth: document.documentElement.scrollWidth,
        sidebarPosition: sidebarStyle.position
      }
    })()`
  )

  assert(
    beforeScroll.scrollWidth <= beforeScroll.clientWidth + 1,
    `${viewport.width}px has horizontal overflow: scrollWidth ${beforeScroll.scrollWidth}, clientWidth ${beforeScroll.clientWidth}`
  )
  assert(beforeScroll.articleBeforeSidebar, `${viewport.width}px article is not before sidebar in DOM order`)

  if (viewport.width < 1024) {
    assert(
      beforeScroll.asideTop >= beforeScroll.articleBottom - 1,
      `${viewport.width}px sidebar is not stacked below the article`
    )
    assert(beforeScroll.sidebarPosition === 'static', `${viewport.width}px sidebar should not be sticky`)
  } else {
    assert(beforeScroll.mainDisplay === 'grid', `${viewport.width}px main layout is not grid`)
    assert(
      beforeScroll.gridTemplateColumns.split(' ').length >= 2,
      `${viewport.width}px main layout does not expose two grid columns`
    )
    assert(beforeScroll.sidebarPosition === 'sticky', `${viewport.width}px sidebar is not sticky`)

    await evaluate(page, 'window.scrollTo(0, 600)')
    await delay(100)

    const stickyTop = await evaluate(
      page,
      `(() => Math.round(document.querySelector('aside').firstElementChild.getBoundingClientRect().top))()`
    )

    assert(stickyTop >= 20 && stickyTop <= 28, `${viewport.width}px sticky sidebar top is ${stickyTop}px`)
  }

  const externalResources = beforeScroll.resources.filter((resource) => {
    const parsed = new URL(resource, targetUrl)
    return parsed.origin !== new URL(targetUrl).origin
  })

  assert(
    externalResources.length === 0,
    `${viewport.width}px loaded unexpected third-party resources: ${externalResources.join(', ')}`
  )

  const tabStops = await collectTabStops(page)
  const firstFocus = tabStops[0]
  const uniqueTabStops = new Set(tabStops.map((tabStop) => `${tabStop.tag}:${tabStop.href}:${tabStop.label}`))

  assert(firstFocus.href === '#main-content', `${viewport.width}px first tab stop is not the skip link`)
  assert(
    uniqueTabStops.size === tabStops.length,
    `${viewport.width}px keyboard traversal repeated or missed focusable controls`
  )
  assert(
    tabStops.some((tabStop) => tabStop.tag === 'button' && tabStop.label === 'Switch to dark theme'),
    `${viewport.width}px theme toggle is not reachable by keyboard`
  )

  await evaluate(page, `document.querySelector('button[aria-label="Switch to dark theme"]').click()`)
  await delay(100)

  const darkTheme = await evaluate(
    page,
    `(() => {
      const toggle = document.querySelector('button[aria-pressed]')

      return {
        buttonLabel: toggle?.getAttribute('aria-label'),
        buttonPressed: toggle?.getAttribute('aria-pressed'),
        classList: Array.from(document.documentElement.classList),
        clientWidth: document.documentElement.clientWidth,
        colorScheme: document.documentElement.style.colorScheme,
        scrollWidth: document.documentElement.scrollWidth,
        theme: document.documentElement.dataset.theme
      }
    })()`
  )

  assert(darkTheme.theme === 'dark', `${viewport.width}px dark theme did not set data-theme="dark"`)
  assert(darkTheme.colorScheme === 'dark', `${viewport.width}px dark theme did not set color-scheme`)
  assert(darkTheme.classList.includes('dark'), `${viewport.width}px dark theme did not set the Tailwind dark class`)
  assert(darkTheme.buttonPressed === 'true', `${viewport.width}px dark theme toggle is not pressed`)
  assert(darkTheme.buttonLabel === 'Switch to light theme', `${viewport.width}px dark theme toggle label is wrong`)
  assert(
    darkTheme.scrollWidth <= darkTheme.clientWidth + 1,
    `${viewport.width}px dark theme has horizontal overflow: scrollWidth ${darkTheme.scrollWidth}, clientWidth ${darkTheme.clientWidth}`
  )

  return {
    width: viewport.width,
    columns: beforeScroll.gridTemplateColumns,
    darkTheme: darkTheme.theme,
    horizontalOverflow: false,
    keyboardStops: tabStops.length,
    firstTabStop: firstFocus.label,
    sidebarPosition: beforeScroll.sidebarPosition
  }
}

const chromeSession = await launchChrome()
let browser
let page

try {
  ;({ browser, page } = await openPage(chromeSession.webSocketUrl))

  const results = []
  for (const viewport of VIEWPORTS) {
    results.push(await checkViewport(page, viewport))
  }

  console.table(results)
  console.log('Layout verification passed.')
} finally {
  page?.close()
  browser?.close()
  await chromeSession.cleanup()
}
