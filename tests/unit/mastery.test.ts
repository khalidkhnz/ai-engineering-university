import { describe, expect, it } from 'vitest'
import type { CurriculumModule } from '@/content/build-curriculum'
import { assessmentSchema } from '@/content/schema'
import { moduleProgress, prerequisitesMet } from '@/services/progress/mastery'
import { emptyLearnerState, type AssessmentAttempt, type LearnerState } from '@/types/learner'

const exam = assessmentSchema.parse({
  id: 'exam',
  moduleId: 'mod',
  kind: 'module-exam',
  title: 't',
  description: 'd',
  version: 1,
  passingScore: 0.7,
  questions: [{ id: 'q', type: 'true-false', prompt: 'p', competency: 'conceptual', explanation: 'e', correct: true }],
})

const mod: CurriculumModule = {
  id: 'mod',
  slug: 'mod',
  title: 'Mod',
  description: 'd',
  phaseId: 'p',
  order: 0,
  difficulty: 'beginner',
  estimatedHours: 1,
  prerequisites: [],
  tags: [],
  topics: [],
  status: 'published',
  version: 1,
  learningObjectives: ['o'],
  lessons: ['l1', 'l2'].map((id, index) => ({
    id,
    slug: id,
    title: id,
    summary: 's',
    estimatedMinutes: 5,
    version: 1,
    objectives: ['o'],
    keyConcepts: [],
    resources: [],
    moduleId: 'mod',
    moduleSlug: 'mod',
    index,
  })),
  exercises: [
    { id: 'e1', lessonId: 'l1', title: 'e', summary: 's', difficulty: 'beginner', competencies: ['implementation'] },
    { id: 'e2', lessonId: 'l2', title: 'e', summary: 's', difficulty: 'beginner', competencies: ['implementation'] },
  ],
  assessmentIds: ['exam'],
  projectIds: [],
  masteryAssessmentId: 'exam',
}

const lesson = (id: string, status: 'in-progress' | 'completed') => ({
  lessonId: id,
  moduleId: 'mod',
  status,
  contentVersion: 1,
  startedAt: 0,
  lastVisitedAt: 0,
  readProgress: 0,
  secondsSpent: 0,
})
const exercise = (id: string, selfScore: number) => ({
  exerciseId: id,
  moduleId: 'mod',
  status: 'done' as const,
  implementation: 'x',
  notes: '',
  repoUrl: '',
  selfScore,
  updatedAt: 0,
})
const attempt = (ratio: number, pending = false): AssessmentAttempt => ({
  id: String(ratio),
  assessmentId: 'exam',
  moduleId: 'mod',
  assessmentVersion: 1,
  startedAt: 0,
  submittedAt: 0,
  answers: {},
  selfGrades: {},
  pendingSelfGrade: pending,
  total: { earned: ratio * 10, max: 10 },
  byCompetency: {},
})
const status = (patch: Partial<LearnerState>) =>
  moduleProgress(mod, { ...emptyLearnerState(), ...patch }, (id) => (id === 'exam' ? exam : undefined)).status
const allLessons = { l1: lesson('l1', 'completed'), l2: lesson('l2', 'completed') }

describe('mastery status', () => {
  it('is unavailable for outline modules', () => {
    expect(moduleProgress({ ...mod, status: 'outline' }, emptyLearnerState(), () => undefined).status).toBe('unavailable')
  })
  it('starts at not-started and moves to learning on any activity', () => {
    expect(status({})).toBe('not-started')
    expect(status({ lessons: { l1: lesson('l1', 'in-progress') } })).toBe('learning')
  })
  it('does not count reading alone as practice', () => {
    expect(status({ lessons: allLessons })).toBe('learning')
    expect(status({ lessons: allLessons, exercises: { e1: exercise('e1', 2) } })).toBe('practiced')
  })
  it('needs a passing, fully graded exam to be assessed', () => {
    const base = { lessons: allLessons, exercises: { e1: exercise('e1', 2) } }
    expect(status({ ...base, attempts: [attempt(0.6)] })).toBe('practiced')
    expect(status({ ...base, attempts: [attempt(0.9, true)] })).toBe('practiced')
    expect(status({ ...base, attempts: [attempt(0.75)] })).toBe('assessed')
  })
  it('needs a high score and strong evidence on every exercise to be mastered', () => {
    const lessons = allLessons
    expect(status({ lessons, exercises: { e1: exercise('e1', 5) }, attempts: [attempt(0.95)] })).toBe('assessed')
    expect(status({ lessons, exercises: { e1: exercise('e1', 5), e2: exercise('e2', 2) }, attempts: [attempt(0.95)] })).toBe('assessed')
    expect(status({ lessons, exercises: { e1: exercise('e1', 4), e2: exercise('e2', 3) }, attempts: [attempt(0.9)] })).toBe('mastered')
  })
})

describe('prerequisitesMet', () => {
  it('requires every prerequisite to be practiced or better', () => {
    const withPrereqs = { ...mod, prerequisites: ['a', 'b'] }
    expect(prerequisitesMet(withPrereqs, (id) => (id === 'a' ? 'mastered' : 'learning'))).toBe(false)
    expect(prerequisitesMet(withPrereqs, () => 'practiced')).toBe(true)
  })
})
