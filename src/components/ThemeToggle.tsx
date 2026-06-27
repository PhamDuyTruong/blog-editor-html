import { Theme } from '../types'

const ThemeToggle = ({ onToggle, theme }: { onToggle: () => void; theme: Theme }) => {
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isDark}
      className="link-focus inline-flex h-9 w-16 shrink-0 items-center rounded-full border border-slate-300 bg-white p-1 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
      onClick={onToggle}
      title={label}
    >
      <span
        aria-hidden="true"
        className={`h-7 w-7 rounded-full border border-slate-200 bg-sky-700 shadow-sm transition-transform duration-150 dark:border-zinc-600 dark:bg-amber-300 motion-reduce:transition-none ${
          isDark ? 'translate-x-7' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

export default ThemeToggle