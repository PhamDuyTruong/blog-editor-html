import { article, deriveTocItems } from '../content/article'

export const transformDate = (dateString: string) => {
  const publishedDate = new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric'
  }).format(new Date(`${dateString}T00:00:00Z`))

  return publishedDate;
}

export const tocItems = deriveTocItems(article.blocks)