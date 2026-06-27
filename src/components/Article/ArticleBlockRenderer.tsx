import type { ArticleBlock } from "../../content/article"

const ArticleBlockRenderer = ({ block }: { block: ArticleBlock }) => {
  switch (block.type) {
    case 'paragraph':
      return <p className="break-words text-lg leading-8 text-slate-700 dark:text-zinc-300">{block.text}</p>
    case 'heading': {
      const className =
        block.level === 2
          ? 'scroll-mt-24 break-words pt-3 text-3xl font-bold leading-tight text-slate-950 dark:text-zinc-50'
          : 'scroll-mt-24 break-words pt-2 text-2xl font-bold leading-tight text-slate-950 dark:text-zinc-50'

      return block.level === 2 ? (
        <h2 className={className} id={block.id}>
          {block.text}
        </h2>
      ) : (
        <h3 className={className} id={block.id}>
          {block.text}
        </h3>
      )
    }
    case 'list':
      return (
        <ul className="list-disc space-y-3 break-words pl-6 text-lg leading-8 text-slate-700 dark:text-zinc-300">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'quote':
      return (
        <blockquote className="border-l-4 border-sky-500 pl-5 text-xl font-medium leading-9 text-slate-800 dark:border-amber-300 dark:text-zinc-100">
          <p className="break-words">{block.text}</p>
          {block.cite ? (
            <cite className="mt-3 block text-sm not-italic text-slate-500 dark:text-zinc-400">{block.cite}</cite>
          ) : null}
        </blockquote>
      )
    case 'code':
      return (
        <pre className="overflow-x-auto rounded-lg bg-slate-950 p-5 text-sm leading-6 text-slate-100 dark:bg-black dark:text-zinc-100">
          <code>{block.code}</code>
        </pre>
      )
  }
}

export default ArticleBlockRenderer