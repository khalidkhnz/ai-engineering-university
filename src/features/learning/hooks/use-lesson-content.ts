import type { MDXContent } from 'mdx/types'
import { useEffect, useState } from 'react'
import { registry, type CurriculumLesson } from '@/content/registry'

type State = { status: 'loading' } | { status: 'ready'; Content: MDXContent } | { status: 'error'; message: string }

/** Callers key their component by lesson id, so state starts fresh per lesson. */
export function useLessonContent(lesson: CurriculumLesson | undefined): State {
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    if (!lesson) return
    let cancelled = false
    registry
      .loadLesson(lesson)
      .then((Content) => !cancelled && setState({ status: 'ready', Content }))
      .catch((e: unknown) => !cancelled && setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }))
    return () => {
      cancelled = true
    }
  }, [lesson])
  return state
}
