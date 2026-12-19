import { useMemo } from 'react'
import { registry } from '@/content/registry'
import { buildOverview } from '@/services/progress/overview'
import { recommend } from '@/services/recommendations/rules'
import { useLearningStore } from '@/stores/learning-store'
import type { LearnerState } from '@/types/learner'

export function useLearnerState(): LearnerState {
  const lessons = useLearningStore((s) => s.lessons)
  const attempts = useLearningStore((s) => s.attempts)
  const exercises = useLearningStore((s) => s.exercises)
  const bookmarks = useLearningStore((s) => s.bookmarks)
  const notes = useLearningStore((s) => s.notes)
  const studyDays = useLearningStore((s) => s.studyDays)
  const practice = useLearningStore((s) => s.practice)
  return useMemo(
    () => ({ lessons, attempts, exercises, bookmarks, notes, studyDays, practice }),
    [lessons, attempts, exercises, bookmarks, notes, studyDays, practice],
  )
}

export function useOverview() {
  const state = useLearnerState()
  return useMemo(() => buildOverview(registry, state), [state])
}

export function useRecommendations(limit?: number) {
  const state = useLearnerState()
  const overview = useOverview()
  return useMemo(() => recommend(registry, state, overview, limit), [state, overview, limit])
}

export function useModuleProgress(moduleId: string) {
  return useOverview().byModule.get(moduleId)
}
