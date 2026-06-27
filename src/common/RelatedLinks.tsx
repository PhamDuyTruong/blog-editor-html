import { article } from '../content/article'

const RelatedLinks = () => {
  return (
    <section
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      aria-labelledby="related-links-heading"
    >
      <h2
        id="related-links-heading"
        className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400"
      >
        Related links
      </h2>
      <ul className="mt-4 space-y-3 text-sm">
        {article.relatedLinks.map((link) => (
          <li key={link.href}>
            <a
              className="link-focus block break-words font-medium text-slate-700 hover:text-sky-700 dark:text-zinc-300 dark:hover:text-cyan-300"
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RelatedLinks