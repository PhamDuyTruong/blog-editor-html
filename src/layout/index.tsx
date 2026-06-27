import { useEffect, useState } from 'react'
import ArticleView from "../components/Article/ArticleView"
import Footer from '../components/Footer'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'

import { useActiveHeading } from '../hooks/useActiveHeading'
import { tocItems } from '../utils'

import { Theme } from '../types'

const Layout = () => {
  const activeTocId = useActiveHeading(tocItems)
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    const root = document.documentElement

    root.dataset.theme = theme
    root.style.colorScheme = theme
    root.classList.toggle('dark', theme === 'dark')

    return () => {
      root.removeAttribute('data-theme')
      root.style.colorScheme = ''
      root.classList.remove('dark')
    }
  }, [theme])

  function toggleTheme() {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 antialiased transition-colors duration-150 dark:bg-zinc-950 dark:text-zinc-50 motion-reduce:transition-none">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-slate-950 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 dark:focus:bg-zinc-50 dark:focus:text-zinc-950 dark:focus-visible:ring-cyan-300"
      >
        Skip to main content
      </a>
      <Header onToggleTheme={toggleTheme} theme={theme} />
      <main
        id="main-content"
        className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 lg:px-10"
      >
        <ArticleView />
        <Sidebar activeTocId={activeTocId} tocItems={tocItems} />
      </main>
      <Footer />
    </div>
  )
}

export default Layout