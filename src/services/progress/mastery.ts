import type { Assessment } from '@/content/schema'
import type { CurriculumModule } from '@/content/build-curriculum'
import type { LearnerState } from '@/types/learner'
import { bestGradedAttempt, scoreRatio } from '../assessments/scoring'

export type MasteryStatus = 'unavailable' | 'not-started' | 'learning' | 'practiced' | 'assessed' | 'mastered'

export const MASTERY_ORDER: MasteryStatus[] = ['unavailable', 'not-started', 'learning', 'practiced', 'assessed', 'mastered']

/** The thresholds are deliberately visible so the learner can see why a status was given. */
export const MASTERY_RULES = {
  masteredScore: 0.85,
  masteredMinExerciseSelfScore: 3,
} as const

export const MASTERY_DESCRIPTIONS: Record<MasteryStatus, string> = {
  unavailable: 'Not written yet. The roadmap shows its outline only.',
  'not-started': 'No activity yet.',
  learning: 'You have opened or completed some lessons.',
  practiced: 'All lessons completed and at least one practical exercise done.',
  assessed: 'Practiced, and the module exam is passed with a fully graded attempt.',
  mastered: `Exam score of ${MASTERY_RULES.masteredScore * 100}% or more, every exercise done and self-scored ${MASTERY_RULES.masteredMinExerciseSelfScore}/5 or higher.`,
}

export interface ModuleProgress {
  completedLessons: number
  totalLessons: number
  ratio: number
  exercisesDone: number
  totalExercises: number
  bestScore?: number
  status: MasteryStatus
}

export function moduleProgress(
  module: CurriculumModule,
  state: LearnerState,
  getAssessment: (id: string) => Assessment | undefined,
): ModuleProgress {
  const totalLessons = module.lessons.length
  const completedLessons = module.lessons.filter((l) => state.lessons[l.id]?.status === 'completed').length
  const submissions = module.exercises.map((e) => state.exercises[e.id]).filter((s) => s !== undefined)
  const done = submissions.filter((s) => s.status === 'done')
  const mastery = module.masteryAssessmentId ? getAssessment(module.masteryAssessmentId) : undefined
  const best = mastery ? bestGradedAttempt(state.attempts, mastery.id) : undefined
  const bestScore = best ? scoreRatio(best.total) : undefined

  const base = {
    completedLessons,
    totalLessons,
    ratio: totalLessons ? completedLessons / totalLessons : 0,
    exercisesDone: done.length,
    totalExercises: module.exercises.length,
    bestScore,
  }
  if (module.status === 'outline') return { ...base, status: 'unavailable' }

  const touched =
    module.lessons.some((l) => state.lessons[l.id]) || submissions.length > 0 || state.attempts.some((a) => a.moduleId === module.id)
  if (!touched) return { ...base, status: 'not-started' }

  const practiced = completedLessons === totalLessons && (module.exercises.length === 0 || done.length > 0)
  if (!practiced) return { ...base, status: 'learning' }

  const passed = mastery !== undefined && bestScore !== undefined && bestScore >= mastery.passingScore
  if (!passed) return { ...base, status: 'practiced' }

  const allExercisesStrong =
    done.length === module.exercises.length && done.every((s) => (s.selfScore ?? 0) >= MASTERY_RULES.masteredMinExerciseSelfScore)
  if (bestScore >= MASTERY_RULES.masteredScore && allExercisesStrong) return { ...base, status: 'mastered' }
  return { ...base, status: 'assessed' }
}

/** Prerequisites are advisory: a module is "ready" when every prerequisite is practiced or better. */
export function prerequisitesMet(module: CurriculumModule, statusOf: (moduleId: string) => MasteryStatus): boolean {
  const practicedIndex = MASTERY_ORDER.indexOf('practiced')
  return module.prerequisites.every((id) => MASTERY_ORDER.indexOf(statusOf(id)) >= practicedIndex)
}
