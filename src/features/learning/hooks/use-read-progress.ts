import { useEffect, useState, type RefObject } from 'react'

/** 0–1 share of the article scrolled past the bottom of the viewport. */
export function useReadProgress(article: RefObject<HTMLElement | null>, contentKey: unknown, onProgress: (ratio: number) => void) {
  const [ratio, setRatio] = useState(0)
  useEffect(() => {
    let frame = 0
    let lastReported = 0
    const measure = () => {
      frame = 0
      const el = article.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height
      const seen = Math.min(total, Math.max(0, window.innerHeight - rect.top))
      const r = total > 0 ? seen / total : 0
      setRatio(r)
      // Persist in 10% steps to avoid a write per scroll event.
      if (r - lastReported >= 0.1 || (r >= 0.98 && lastReported < 0.98)) {
        lastReported = r
        onProgress(r)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [article, contentKey, onProgress])
  return ratio
}
