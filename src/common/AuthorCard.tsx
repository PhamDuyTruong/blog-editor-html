import { article } from '../content/article'

const AuthorCard = () => {
  return (
    <section
      id="author"
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <p className="text-sm font-semibold uppercase tracking-wide text-sky-700 dark:text-amber-300">Author</p>
      <h2 className="mt-3 text-xl font-bold text-slate-950 dark:text-zinc-50">{article.author.name}</h2>
      <p className="mt-1 text-sm font-medium text-slate-600 dark:text-zinc-400">{article.author.role}</p>
      <p className="mt-4 text-sm leading-6 text-slate-700 dark:text-zinc-300">{article.author.bio}</p>
      {article.author.profileUrl ? (
        <a
          className="link-focus mt-4 inline-flex break-words text-sm font-semibold text-sky-700 hover:text-sky-900 dark:text-cyan-300 dark:hover:text-cyan-100"
          href={article.author.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View profile
        </a>
      ) : null}
    </section>
  )
}

export default AuthorCard