import { describe, expect, it } from 'vitest'

import { article, deriveTocItems } from './article'

describe('article content model', () => {
  it('derives table-of-contents items from heading blocks in article order', () => {
    expect(deriveTocItems(article.blocks)).toEqual([
      { id: 'responsive-rhythm', label: 'Responsive Rhythm', level: 2 },
      { id: 'layout-composition', label: 'Layout Composition', level: 2 },
      { id: 'details-that-travel', label: 'Details That Travel', level: 3 }
    ])
  })

  it('returns an empty table of contents when article blocks have no headings', () => {
    expect(
      deriveTocItems([
        { type: 'paragraph', text: 'Introductory copy only.' },
        { type: 'quote', text: 'A quote without a heading.' }
      ])
    ).toEqual([])
  })

  it('preserves heading level metadata for nested table-of-contents items', () => {
    expect(
      deriveTocItems([
        { type: 'heading', id: 'section', level: 2, text: 'Section' },
        { type: 'heading', id: 'nested-section', level: 3, text: 'Nested section' }
      ])
    ).toEqual([
      { id: 'section', label: 'Section', level: 2 },
      { id: 'nested-section', label: 'Nested section', level: 3 }
    ])
  })
})
