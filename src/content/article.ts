export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; id: string; level: 2 | 3; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'code'; language: string; code: string }

export type CoverImage = {
  src: string
  alt: string
  width: number
  height: number
  aspectRatio: string
  sourceNote?: string
}

export type Author = {
  name: string
  role: string
  bio: string
  profileUrl?: string
}

export type RelatedLink = {
  label: string
  href: string
  external?: boolean
}

export type Article = {
  title: string
  description: string
  publishedAt: string
  readingTimeMinutes: number
  coverImage: CoverImage
  author: Author
  tags: string[]
  relatedLinks: RelatedLink[]
  blocks: ArticleBlock[]
}

export type TocItem = {
  id: string
  label: string
  level: 2 | 3
}

export const article: Article = {
  title: 'Designing Responsive Editorial Rhythm',
  description:
    'A practical look at building readable article pages that keep structure, context, and flow intact across screen sizes.',
  publishedAt: '2026-06-27',
  readingTimeMinutes: 6,
  coverImage: {
    src: '/cover-editorial-layout.svg',
    alt: 'Abstract editorial page layout with article column and sidebar',
    width: 1600,
    height: 900,
    aspectRatio: '16 / 9',
    sourceNote: 'Local generated SVG placeholder'
  },
  author: {
    name: 'Maya Tran',
    role: 'Editorial Design Engineer',
    bio: 'Maya designs content-heavy interfaces with a focus on rhythm, access, and resilient layout systems.',
    profileUrl: 'https://example.com/maya-tran'
  },
  tags: ['Responsive Design', 'Accessibility', 'React', 'Editorial UI'],
  relatedLinks: [
    { label: 'Layout Checklist', href: '#layout-composition' },
    { label: 'Accessibility Notes', href: '#details-that-travel' },
    { label: 'External Reference', href: 'https://example.com/editorial-layouts', external: true }
  ],
  blocks: [
    {
      type: 'paragraph',
      text: 'Readable editorial pages are built from calm constraints: measured line lengths, predictable spacing, and a layout that protects the article before decorating its edges.'
    },
    {
      type: 'heading',
      id: 'responsive-rhythm',
      level: 2,
      text: 'Responsive Rhythm'
    },
    {
      type: 'paragraph',
      text: 'On small screens, the article should arrive first. Supporting metadata belongs nearby, but never before the reader gets the main story.'
    },
    {
      type: 'list',
      items: [
        'Start with the narrowest viewport.',
        'Keep line length comfortable on wide screens.',
        'Let spacing scale by layout context, not by decoration.'
      ]
    },
    {
      type: 'heading',
      id: 'layout-composition',
      level: 2,
      text: 'Layout Composition'
    },
    {
      type: 'paragraph',
      text: 'A desktop sidebar can stay useful without becoming heavy. It should hold navigation and context while the article remains visually dominant.'
    },
    {
      type: 'quote',
      text: 'Good editorial layout gives the reader orientation without asking for attention.',
      cite: 'Editorial Systems Handbook'
    },
    {
      type: 'heading',
      id: 'details-that-travel',
      level: 3,
      text: 'Details That Travel'
    },
    {
      type: 'paragraph',
      text: 'The same semantic structure should survive across viewports. Landmarks, headings, focus states, and image dimensions are part of the design, not afterthoughts.'
    },
    {
      type: 'code',
      language: 'css',
      code: '.article-heading { scroll-margin-top: 6rem; }'
    }
  ]
}

export function deriveTocItems(blocks: ArticleBlock[]): TocItem[] {
  return blocks.flatMap((block) => {
    if (block.type !== 'heading') {
      return []
    }

    return [
      {
        id: block.id,
        label: block.text,
        level: block.level
      }
    ]
  })
}
