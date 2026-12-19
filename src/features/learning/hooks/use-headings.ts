import { useEffect, useState, type RefObject } from 'react'

export interface Heading {
  id: string
  text: string
  level: 2 | 3
}

/** Reads h2/h3 (ids from rehype-slug) once the lesson renders, and tracks the active one. */
export function useHeadings(container: RefObject<HTMLElement | null>, contentKey: unknown) {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [activeId, setActiveId] = useState<string>()

  useEffect(() => {
    const root = container.current
    if (!root) return
    const elements = [...root.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id]')].filter((el) => !el.closest('.not-prose'))
    setHeadings(elements.map((el) => ({ id: el.id, text: el.textContent ?? '', level: el.tagName === 'H2' ? 2 : 3 })))
    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [container, contentKey])

  return { headings, activeId }
}
