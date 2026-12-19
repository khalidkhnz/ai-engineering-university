import type { Assessment, Competency, Question } from '@/content/schema'
import type { Answer, AssessmentAttempt, SelfGrade } from '@/types/learner'

export const isSelfGraded = (q: Question) => q.type === 'short-answer' || q.type === 'scenario'

/**
 * Fraction of a question's points earned, or null if it still needs a self-grade.
 * Multiple-select gives partial credit: each wrong pick cancels a right one,
 * so selecting every option never scores.
 */
export function questionCredit(q: Question, answer: Answer | undefined, selfGrade?: SelfGrade): number | null {
  if (isSelfGraded(q)) {
    if (!answer || answer.kind !== 'text' || answer.value.trim() === '') return 0
    return selfGrade ?? null
  }
  if (!answer) return 0
  switch (q.type) {
    case 'single':
      return answer.kind === 'single' && answer.optionId === q.correct ? 1 : 0
    case 'true-false':
      return answer.kind === 'boolean' && answer.value === q.correct ? 1 : 0
    case 'multiple': {
      if (answer.kind !== 'multiple') return 0
      const correct = new Set(q.correct)
      const right = answer.optionIds.filter((id) => correct.has(id)).length
      const wrong = answer.optionIds.length - right
      return Math.max(0, (right - wrong) / correct.size)
    }
    default:
      return 0
  }
}

export interface ScoreResult {
  total: { earned: number; max: number }
  byCompetency: Partial<Record<Competency, { earned: number; max: number }>>
  pendingSelfGrade: boolean
}

export function scoreAssessment(
  assessment: Assessment,
  answers: Record<string, Answer>,
  selfGrades: Record<string, SelfGrade>,
): ScoreResult {
  const result: ScoreResult = { total: { earned: 0, max: 0 }, byCompetency: {}, pendingSelfGrade: false }
  for (const q of assessment.questions) {
    const credit = questionCredit(q, answers[q.id], selfGrades[q.id])
    if (credit === null) result.pendingSelfGrade = true
    const earned = (credit ?? 0) * q.points
    const bucket = (result.byCompetency[q.competency] ??= { earned: 0, max: 0 })
    bucket.earned += earned
    bucket.max += q.points
    result.total.earned += earned
    result.total.max += q.points
  }
  return result
}

export const scoreRatio = (s: { earned: number; max: number }) => (s.max === 0 ? 0 : s.earned / s.max)

/** Best fully graded attempt; provisional attempts never count toward mastery. */
export function bestGradedAttempt(attempts: AssessmentAttempt[], assessmentId: string): AssessmentAttempt | undefined {
  let best: AssessmentAttempt | undefined
  for (const a of attempts) {
    if (a.assessmentId !== assessmentId || a.pendingSelfGrade) continue
    if (!best || scoreRatio(a.total) > scoreRatio(best.total)) best = a
  }
  return best
}

export const latestAttempt = (attempts: AssessmentAttempt[], assessmentId: string) =>
  attempts.filter((a) => a.assessmentId === assessmentId).at(-1)
