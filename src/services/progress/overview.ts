import type { Curriculum, CurriculumLesson, CurriculumModule } from '@/content/build-curriculum'
import type { Assessment, Competency } from '@/content/schema'
import { addDays, toLocalDate } from '@/lib/dates'
import type { LearnerState } from '@/types/learner'
import { latestAttempt, scoreRatio } from '../assessments/scoring'
import { moduleProgress, type MasteryStatus, type ModuleProgress } from './mastery'

export interface CurriculumView extends Curriculum {
  getAssessment: (id: string) => Assessment | undefined
  getLesson: (id: string) => CurriculumLesson | undefined
  getModule: (id: string) => CurriculumModule | undefined
}

export function progressByModule(c: CurriculumView, state: LearnerState): Map<string, ModuleProgress> {
  return new Map(c.modules.map((m) => [m.id, moduleProgress(m, state, c.getAssessment)]))
}

export interface PhaseProgress {
  phaseId: string
  title: string
  order: number
  authoredModules: number
  totalModules: number
  completedLessons: number
  totalLessons: number
  ratio: number
}

export function phaseProgress(c: CurriculumView, byModule: Map<string, ModuleProgress>): PhaseProgress[] {
  return c.phases.map((p) => {
    const modules = c.modules.filter((m) => m.phaseId === p.id)
    const totals = modules.reduce(
      (acc, m) => {
        const mp = byModule.get(m.id)
        acc.completed += mp?.completedLessons ?? 0
        acc.total += mp?.totalLessons ?? 0
        return acc
      },
      { completed: 0, total: 0 },
    )
    return {
      phaseId: p.id,
      title: p.title,
      order: p.order,
      authoredModules: modules.filter((m) => m.status !== 'outline').length,
      totalModules: modules.length,
      completedLessons: totals.completed,
      totalLessons: totals.total,
      ratio: totals.total ? totals.completed / totals.total : 0,
    }
  })
}

/** Consecutive active days ending today, or yesterday if today has no activity yet. */
export function studyStreak(state: LearnerState, now = Date.now()): number {
  const active = (date: string) => {
    const d = state.studyDays[date]
    return !!d && (d.seconds >= 60 || d.lessonsCompleted > 0 || d.assessmentsTaken > 0)
  }
  let day = toLocalDate(now)
  if (!active(day)) day = addDays(day, -1)
  let streak = 0
  while (active(day)) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}

export const totalStudySeconds = (state: LearnerState) => Object.values(state.studyDays).reduce((sum, d) => sum + d.seconds, 0)

export function lastVisitedLesson(c: CurriculumView, state: LearnerState): CurriculumLesson | undefined {
  const latest = Object.values(state.lessons).sort((a, b) => b.lastVisitedAt - a.lastVisitedAt)[0]
  return latest ? c.getLesson(latest.lessonId) : undefined
}

export interface CompetencyScore {
  competency: Competency
  earned: number
  max: number
  ratio: number
}

/** Uses each assessment's latest graded attempt, so improvement replaces old weaknesses. */
export function competencyScores(state: LearnerState, assessments: Assessment[]): CompetencyScore[] {
  const totals = new Map<Competency, { earned: number; max: number }>()
  for (const a of assessments) {
    const attempt = latestAttempt(
      state.attempts.filter((t) => !t.pendingSelfGrade),
      a.id,
    )
    if (!attempt) continue
    for (const [competency, s] of Object.entries(attempt.byCompetency) as [Competency, { earned: number; max: number }][]) {
      const t = totals.get(competency) ?? { earned: 0, max: 0 }
      t.earned += s.earned
      t.max += s.max
      totals.set(competency, t)
    }
  }
  return [...totals.entries()].map(([competency, s]) => ({ competency, ...s, ratio: scoreRatio(s) })).sort((a, b) => a.ratio - b.ratio)
}

export const WEAK_COMPETENCY_THRESHOLD = 0.6

export interface Overview {
  byModule: Map<string, ModuleProgress>
  phases: PhaseProgress[]
  completedLessons: number
  totalLessons: number
  statusCounts: Record<MasteryStatus, number>
  streak: number
  studySeconds: number
  attemptsTaken: number
  averageScore?: number
  exercisesDone: number
  competencies: CompetencyScore[]
  currentModule?: CurriculumModule
  continueLesson?: CurriculumLesson
}

export function buildOverview(c: CurriculumView, state: LearnerState, now = Date.now()): Overview {
  const byModule = progressByModule(c, state)
  const statusCounts = { unavailable: 0, 'not-started': 0, learning: 0, practiced: 0, assessed: 0, mastered: 0 }
  for (const mp of byModule.values()) statusCounts[mp.status]++
  const graded = state.attempts.filter((a) => !a.pendingSelfGrade)
  const last = lastVisitedLesson(c, state)
  const currentModule = last ? c.getModule(last.moduleId) : undefined
  return {
    byModule,
    phases: phaseProgress(c, byModule),
    completedLessons: Object.values(state.lessons).filter((l) => l.status === 'completed' && c.getLesson(l.lessonId)).length,
    totalLessons: c.modules.reduce((n, m) => n + m.lessons.length, 0),
    statusCounts,
    streak: studyStreak(state, now),
    studySeconds: totalStudySeconds(state),
    attemptsTaken: state.attempts.length,
    averageScore: graded.length ? graded.reduce((s, a) => s + scoreRatio(a.total), 0) / graded.length : undefined,
    exercisesDone: Object.values(state.exercises).filter((e) => e.status === 'done').length,
    competencies: competencyScores(state, c.assessments),
    currentModule,
    continueLesson: last && state.lessons[last.id]?.status !== 'completed' ? last : undefined,
  }
}
