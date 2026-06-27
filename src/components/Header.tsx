import ThemeToggle from "./ThemeToggle"
import { Theme } from "../types"

const Header = ({ onToggleTheme, theme }: { onToggleTheme: () => void; theme: Theme }) => {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-sky-700 dark:text-amber-300">
          Field Notes
        </p>
        <div className="flex items-center gap-3 sm:gap-4">
          <nav aria-label="Site" className="flex items-center gap-4 text-sm font-medium">
            <a
              className="link-focus text-slate-700 hover:text-sky-700 dark:text-zinc-200 dark:hover:text-cyan-300"
              href="#responsive-rhythm"
            >
              Article
            </a>
            <a
              className="link-focus text-slate-700 hover:text-sky-700 dark:text-zinc-200 dark:hover:text-cyan-300"
              href="#author"
            >
              Author
            </a>
          </nav>
          <ThemeToggle onToggle={onToggleTheme} theme={theme} />
        </div>
      </div>
    </header>
  )
}

export default Header