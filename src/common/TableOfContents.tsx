import type { TocItem } from "../content/article";

const TableOfContents = ({ activeId, items }: { activeId: string; items: TocItem[] }) => {
  return (
    <nav
      aria-label="Table of contents"
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">Contents</h2>
      <ol className="mt-4 space-y-3 text-sm">
        {items.map((item) => {
          const isActive = item.id === activeId

          return (
            <li className={item.level === 3 ? 'pl-4' : undefined} key={item.id}>
              <a
                aria-current={isActive ? 'location' : undefined}
                className={`link-focus block break-words border-l-2 py-1 pl-3 ${
                  isActive
                    ? 'border-sky-600 font-semibold text-slate-950 dark:border-amber-300 dark:text-zinc-50'
                    : 'border-transparent text-slate-700 hover:border-sky-200 hover:text-sky-700 dark:text-zinc-300 dark:hover:border-cyan-700 dark:hover:text-cyan-300'
                }`}
                href={`#${item.id}`}
              >
                {item.label}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default TableOfContents