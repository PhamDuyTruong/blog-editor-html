import { useEffect, useState } from 'react'
import { TocItem } from '../content/article'

export const useActiveHeading = (items: TocItem[]) => {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '')

  useEffect(() => {
    if (items.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    const visibleHeadings = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleHeadings.set(entry.target.id, entry.boundingClientRect.top)
            return
          }

          visibleHeadings.delete(entry.target.id)
        })

        const [nextActiveId] =
          Array.from(visibleHeadings.entries()).sort(([, firstTop], [, secondTop]) => firstTop - secondTop)[0] ?? []

        if (nextActiveId) {
          setActiveId(nextActiveId)
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.5, 1]
      }
    )

    items.forEach((item) => {
      const heading = document.getElementById(item.id)

      if (heading) {
        observer.observe(heading)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [items])

  return activeId
}