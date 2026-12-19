import type { CurriculumView, Overview } from '../progress/overview'
import { prerequisitesMet } from '../progress/mastery'
import { WEAK_COMPETENCY_THRESHOLD } from '../progress/overview'
import { COMPETENCY_LABELS } from '@/constants/competencies'
import type { LearnerState } from '@/types/learner'

export interface Recommendation {
  id: string
  title: string
  /** Plain-language rule that produced this recommendation. */
  reason: string
  href: string
  kind: 'continue' | 'grade' | 'assess' | 'revise' | 'practice' | 'start' | 'reread'
}

const lessonHref = (moduleSlug: string, lessonSlug: string) => `/learn/${moduleSlug}/${lessonSlug}`

/** Transparent, ordered rules; the first matches are the most urgent. No model calls. */
export function recommend(c: CurriculumView, state: LearnerState, overview: Overview, limit = 4): Recommendation[] {
  const out: Recommendation[] = []
  const add = (r: Recommendation) => {
    if (!out.some((o) => o.id === r.id)) out.push(r)
  }

  if (overview.continueLesson) {
    const l = overview.continueLesson
    add({
      id: `continue-${l.id}`,
      kind: 'continue',
      title: `Continue “${l.title}”`,
      reason: 'You opened this lesson most recently and have not completed it.',
      href: lessonHref(l.moduleSlug, l.slug),
    })
  }

  for (const attempt of state.attempts) {
    if (!attempt.pendingSelfGrade) continue
    const a = c.getAssessment(attempt.assessmentId)
    if (a)
      add({
        id: `grade-${attempt.id}`,
        kind: 'grade',
        title: `Grade your written answers in “${a.title}”`,
        reason: 'Free-text answers need your self-grade before the attempt counts toward mastery.',
        href: `/assessments/${a.id}?attempt=${attempt.id}`,
      })
  }

  for (const m of c.modules) {
    const mp = overview.byModule.get(m.id)
    if (!mp || !m.masteryAssessmentId) continue
    const exam = c.getAssessment(m.masteryAssessmentId)
    if (!exam) continue
    if (mp.status === 'practiced' && mp.bestScore === undefined) {
      add({
        id: `assess-${m.id}`,
        kind: 'assess',
        title: `Take the “${m.title}” exam`,
        reason: 'All lessons are complete and you have practical evidence; the exam is the next step to “assessed”.',
        href: `/assessments/${exam.id}`,
      })
    } else if (mp.bestScore !== undefined && mp.bestScore < exam.passingScore) {
      add({
        id: `revise-${m.id}`,
        kind: 'revise',
        title: `Revise “${m.title}” and retake the exam`,
        reason: `Your best score is ${Math.round(mp.bestScore * 100)}%, below the ${Math.round(exam.passingScore * 100)}% pass mark.`,
        href: `/courses/${m.slug}`,
      })
    }
    if (mp.completedLessons === mp.totalLessons && mp.totalLessons > 0 && mp.exercisesDone === 0 && m.exercises[0]) {
      add({
        id: `practice-${m.id}`,
        kind: 'practice',
        title: `Do a practical exercise for “${m.title}”`,
        reason: 'Reading is not practice: at least one exercise is needed to reach “practiced”.',
        href: `/labs?module=${m.id}`,
      })
    }
  }

  for (const p of Object.values(state.lessons)) {
    const l = c.getLesson(p.lessonId)
    if (l && p.status === 'completed' && l.version > p.contentVersion) {
      add({
        id: `reread-${l.id}`,
        kind: 'reread',
        title: `Re-read “${l.title}”`,
        reason: 'This lesson was revised after you completed it.',
        href: lessonHref(l.moduleSlug, l.slug),
      })
    }
  }

  const weakest = overview.competencies[0]
  if (weakest && weakest.ratio < WEAK_COMPETENCY_THRESHOLD) {
    add({
      id: `weak-${weakest.competency}`,
      kind: 'revise',
      title: `Strengthen ${COMPETENCY_LABELS[weakest.competency].toLowerCase()}`,
      reason: `Your latest graded answers score ${Math.round(weakest.ratio * 100)}% on this competency.`,
      href: '/stats',
    })
  }

  const statusOf = (id: string) => overview.byModule.get(id)?.status ?? 'unavailable'
  const available = c.modules.filter((m) => m.status !== 'outline' && statusOf(m.id) === 'not-started')
  const next = available.find((m) => prerequisitesMet(m, statusOf)) ?? available[0]
  const first = next?.lessons[0]
  if (next && first) {
    const ready = prerequisitesMet(next, statusOf)
    add({
      id: `start-${next.id}`,
      kind: 'start',
      title: `Start “${next.title}”`,
      reason: ready
        ? 'Its prerequisites are practiced and it is next in roadmap order.'
        : 'It is the next written module. Some of its prerequisites are not yet practiced (or not yet written).',
      href: lessonHref(next.slug, first.slug),
    })
  }

  return out.slice(0, limit)
}
