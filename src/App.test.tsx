import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import App from './App'

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []

  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()

  constructor(private readonly callback: IntersectionObserverCallback) {
    MockIntersectionObserver.instances.push(this)
  }

  trigger(entries: Array<Partial<IntersectionObserverEntry> & { target: Element }>) {
    this.callback(
      entries.map((entry) => ({
        time: 0,
        rootBounds: null,
        boundingClientRect: { top: 0 } as DOMRectReadOnly,
        intersectionRect: {} as DOMRectReadOnly,
        intersectionRatio: entry.isIntersecting ? 1 : 0,
        isIntersecting: false,
        ...entry
      })),
      this as unknown as IntersectionObserver
    )
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  MockIntersectionObserver.instances = []
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  document.documentElement.classList.remove('dark')
})

describe('responsive editorial app shell', () => {
  it('renders semantic landmarks, article content, sidebar navigation, and stable cover media', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content'
    )
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()

    const article = screen.getByRole('article')
    expect(within(article).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Designing Responsive Editorial Rhythm'
    )
    expect(within(article).getByText(/6 min read/i)).toBeInTheDocument()
    expect(within(article).getByText(/Responsive Rhythm/)).toBeInTheDocument()

    const cover = within(article).getByRole('img', {
      name: /abstract editorial page layout/i
    })
    expect(cover).toHaveAttribute('width', '1600')
    expect(cover).toHaveAttribute('height', '900')

    const sidebar = screen.getByRole('complementary')
    expect(within(sidebar).getByText('Maya Tran')).toBeInTheDocument()
    expect(within(sidebar).getByRole('navigation', { name: /table of contents/i })).toBeInTheDocument()
    expect(
      within(sidebar).getByRole('link', { name: /layout composition/i })
    ).toHaveAttribute('href', '#layout-composition')
  })

  it('renders structured article blocks and safe related links', () => {
    render(<App />)

    const article = screen.getByRole('article')
    expect(within(article).getByRole('list')).toBeInTheDocument()
    expect(within(article).getByText(/good editorial layout/i).closest('blockquote')).toBeInTheDocument()
    expect(within(article).getByText('.article-heading { scroll-margin-top: 6rem; }').closest('pre')).toHaveClass(
      'overflow-x-auto'
    )

    const sidebar = screen.getByRole('complementary')
    const externalReference = within(sidebar).getByRole('link', { name: /external reference/i })
    expect(externalReference).toHaveAttribute('href', 'https://example.com/editorial-layouts')
    expect(externalReference).toHaveAttribute('target', '_blank')
    expect(externalReference).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('highlights the current table-of-contents item using IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

    render(<App />)

    const observer = MockIntersectionObserver.instances[0]
    expect(observer.observe).toHaveBeenCalledTimes(3)

    act(() => {
      observer.trigger([
        {
          target: screen.getByRole('heading', { level: 2, name: /layout composition/i }),
          isIntersecting: true,
          boundingClientRect: { top: 24 } as DOMRectReadOnly
        }
      ])
    })

    expect(screen.getByRole('link', { name: /layout composition/i })).toHaveAttribute(
      'aria-current',
      'location'
    )
  })

  it('lets readers switch between light and dark reading themes', async () => {
    const user = userEvent.setup()

    render(<App />)

    const darkToggle = screen.getByRole('button', { name: /switch to dark theme/i })
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(document.documentElement.style.colorScheme).toBe('light')
    expect(darkToggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(darkToggle)

    const lightToggle = screen.getByRole('button', { name: /switch to light theme/i })
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(lightToggle).toHaveAttribute('aria-pressed', 'true')

    await user.click(lightToggle)

    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(document.documentElement.style.colorScheme).toBe('light')
  })
})
