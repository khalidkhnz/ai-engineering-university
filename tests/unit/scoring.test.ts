import { describe, expect, it } from 'vitest'
import { assessmentSchema, type Assessment } from '@/content/schema'
import { bestGradedAttempt, questionCredit, scoreAssessment } from '@/services/assessments/scoring'
import type { AssessmentAttempt } from '@/types/learner'

const assessment: Assessment = assessmentSchema.parse({
  id: 'quiz',
  moduleId: 'm',
  kind: 'module-exam',
  title: 't',
  description: 'd',
  version: 1,
  questions: [
    {
      id: 's',
      type: 'single',
      prompt: 'p',
      competency: 'conceptual',
      explanation: 'e',
      options: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      correct: 'a',
    },
    {
      id: 'm',
      type: 'multiple',
      prompt: 'p',
      competency: 'implementation',
      explanation: 'e',
      points: 2,
      options: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
        { id: 'c', label: 'C' },
        { id: 'd', label: 'D' },
      ],
      correct: ['a', 'b'],
    },
    { id: 't', type: 'true-false', prompt: 'p', competency: 'conceptual', explanation: 'e', correct: false },
    { id: 'w', type: 'short-answer', prompt: 'p', competency: 'communication', explanation: 'e', criteria: ['c'], modelAnswer: 'm' },
  ],
})
const q = (id: string) => assessment.questions.find((x) => x.id === id)!

describe('questionCredit', () => {
  it('scores single choice and true/false exactly', () => {
    expect(questionCredit(q('s'), { kind: 'single', optionId: 'a' })).toBe(1)
    expect(questionCredit(q('s'), { kind: 'single', optionId: 'b' })).toBe(0)
    expect(questionCredit(q('t'), { kind: 'boolean', value: false })).toBe(1)
    expect(questionCredit(q('t'), undefined)).toBe(0)
  })

  it('gives multiple-select partial credit and penalises wrong picks', () => {
    expect(questionCredit(q('m'), { kind: 'multiple', optionIds: ['a', 'b'] })).toBe(1)
    expect(questionCredit(q('m'), { kind: 'multiple', optionIds: ['a'] })).toBe(0.5)
    expect(questionCredit(q('m'), { kind: 'multiple', optionIds: ['a', 'c'] })).toBe(0)
    expect(questionCredit(q('m'), { kind: 'multiple', optionIds: ['a', 'b', 'c', 'd'] })).toBe(0)
  })

  it('leaves written answers pending until self-graded, and scores empty answers as zero', () => {
    expect(questionCredit(q('w'), { kind: 'text', value: 'my answer' })).toBeNull()
    expect(questionCredit(q('w'), { kind: 'text', value: 'my answer' }, 0.5)).toBe(0.5)
    expect(questionCredit(q('w'), { kind: 'text', value: '   ' })).toBe(0)
  })
})

describe('scoreAssessment', () => {
  it('totals points and splits them by competency', () => {
    const r = scoreAssessment(
      assessment,
      {
        s: { kind: 'single', optionId: 'a' },
        m: { kind: 'multiple', optionIds: ['a'] },
        t: { kind: 'boolean', value: true },
        w: { kind: 'text', value: 'x' },
      },
      { w: 1 },
    )
    expect(r.total).toEqual({ earned: 3, max: 5 })
    expect(r.pendingSelfGrade).toBe(false)
    expect(r.byCompetency.conceptual).toEqual({ earned: 1, max: 2 })
    expect(r.byCompetency.implementation).toEqual({ earned: 1, max: 2 })
  })

  it('marks the attempt pending while a written answer is ungraded', () => {
    expect(scoreAssessment(assessment, { w: { kind: 'text', value: 'x' } }, {}).pendingSelfGrade).toBe(true)
  })
})

describe('bestGradedAttempt', () => {
  const attempt = (id: string, earned: number, pending = false): AssessmentAttempt => ({
    id,
    assessmentId: 'quiz',
    moduleId: 'm',
    assessmentVersion: 1,
    startedAt: 0,
    submittedAt: 0,
    answers: {},
    selfGrades: {},
    pendingSelfGrade: pending,
    total: { earned, max: 5 },
    byCompetency: {},
  })
  it('ignores provisional attempts', () => {
    expect(bestGradedAttempt([attempt('a', 2), attempt('b', 5, true), attempt('c', 4)], 'quiz')?.id).toBe('c')
  })
})
