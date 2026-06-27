import { article } from '../../content/article'
import ArticleBlockRenderer from './ArticleBlockRenderer'
import { transformDate } from '../../utils'

const ArticleView = () => {
  return (
    <article className="min-w-0">
      <div className="mx-auto max-w-[72ch] lg:mx-0">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-sky-700 dark:text-amber-300">
          Editorial Systems
       </p>
        <h1 className="break-words text-balance text-4xl font-bold leading-tight text-slate-950 dark:text-zinc-50 sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-5 break-words text-pretty text-lg leading-8 text-slate-700 dark:text-zinc-300">
          {article.description}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-zinc-400">
          <time dateTime={article.publishedAt}>{transformDate(article.publishedAt)}</time>
          <span aria-hidden="true">-</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>
      </div>

      <figure className="my-10 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <img
          src={article.coverImage.src}
          alt={article.coverImage.alt}
          width={article.coverImage.width}
          height={article.coverImage.height}
          className="aspect-video w-full object-cover"
          decoding="async"
          fetchPriority="high"
        />
      </figure>

      <div className="mx-auto max-w-[72ch] space-y-7 lg:mx-0">
        {article.blocks.map((block, index) => (
          <ArticleBlockRenderer block={block} key={`${block.type}-${index}`} />
        ))}
      </div>
    </article>
  )
}

export default ArticleView