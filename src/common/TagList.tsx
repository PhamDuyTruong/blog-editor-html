import { article } from '../content/article'

const TagList = () => {
  return (
    <section
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      aria-labelledby="tags-heading"
    >
      <h2 id="tags-heading" className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
        Tags
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {article.tags.map((tag) => (
          <li key={tag}>
            <a
              className="link-focus inline-flex max-w-full break-words rounded-full border border-slate-200 px-3 py-1 text-sm font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-cyan-500 dark:hover:bg-zinc-800 dark:hover:text-cyan-200"
              href={`#${tag.toLowerCase().replaceAll(' ', '-')}`}
            >
              {tag}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TagList;
