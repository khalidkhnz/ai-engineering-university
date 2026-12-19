import { useEffect } from 'react'
import { useLearningStore } from '@/stores/learning-store'

const TICK_SECONDS = 15
const IDLE_AFTER_MS = 3 * 60_000

/** Counts time only while the tab is visible and the learner has interacted recently. */
export function useStudyTimer(lessonId: string | undefined) {
  const addStudyTime = useLearningStore((s) => s.addStudyTime)

  useEffect(() => {
    let lastActivity = Date.now()
    const markActive = () => {
      lastActivity = Date.now()
    }
    const events = ['scroll', 'keydown', 'pointermove', 'pointerdown'] as const
    events.forEach((e) => window.addEventListener(e, markActive, { passive: true }))
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActivity < IDLE_AFTER_MS) {
        void addStudyTime(lessonId, TICK_SECONDS)
      }
    }, TICK_SECONDS * 1000)
    return () => {
      window.clearInterval(timer)
      events.forEach((e) => window.removeEventListener(e, markActive))
    }
  }, [lessonId, addStudyTime])
}
