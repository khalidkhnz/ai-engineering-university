import { describe, expect, it } from 'vitest'
import { registry } from '@/content/registry'
import { addDays, toLocalDate } from '@/lib/dates'
import { buildOverview, studyStreak } from '@/services/progress/overview'
import { recommend } from '@/services/recommendations/rules'
import { emptyLearnerState, type StudyDay } from '@/types/learner'

const day = (date: string, seconds: number): StudyDay => ({ date, seconds, lessonsCompleted: 0, assessmentsTaken: 0 })

describe('studyStreak', () => {
  const now = new Date(2026, 11, 19, 12).getTime()
  const today = toLocalDate(now)
  it('counts consecutive active days ending today', () => {
    const state = {
      ...emptyLearnerState(),
      studyDays: {
        [today]: day(today, 600),
        [addDays(today, -1)]: day(addDays(today, -1), 120),
        [addDays(today, -3)]: day(addDays(today, -3), 900),
      },
    }
    expect(studyStreak(state, now)).toBe(2)
  })
  it('keeps yesterday’s streak alive before today’s first session', () => {
    const y = addDays(today, -1)
    expect(studyStreak({ ...emptyLearnerState(), studyDays: { [y]: day(y, 300) } }, now)).toBe(1)
  })
  it('ignores days with under a minute of activity', () => {
    expect(studyStreak({ ...emptyLearnerState(), studyDays: { [today]: day(today, 30) } }, now)).toBe(0)
  })
})

describe('overview and recommendations on the real curriculum', () => {
  it('reports zero progress for a new learner, with no invented numbers', () => {
    const o = buildOverview(registry, emptyLearnerState())
    expect(o.completedLessons).toBe(0)
    expect(o.studySeconds).toBe(0)
    expect(o.averageScore).toBeUndefined()
    expect(o.competencies).toEqual([])
    expect(o.totalLessons).toBe(registry.lessons.length)
  })

  it('recommends starting the first written module, with a reason', () => {
    const recs = recommend(registry, emptyLearnerState(), buildOverview(registry, emptyLearnerState()))
    const first = registry.modules.find((m) => m.status !== 'outline')!
    expect(recs[0]).toMatchObject({ kind: 'start', href: `/learn/${first.slug}/${first.lessons[0]!.slug}` })
    expect(recs[0]!.reason.length).toBeGreaterThan(10)
  })

  it('recommends continuing an unfinished lesson first', () => {
    const lesson = registry.lessons[1]!
    const state = {
      ...emptyLearnerState(),
      lessons: {
        [lesson.id]: {
          lessonId: lesson.id,
          moduleId: lesson.moduleId,
          status: 'in-progress' as const,
          contentVersion: 1,
          startedAt: 1,
          lastVisitedAt: 2,
          readProgress: 0.3,
          secondsSpent: 60,
        },
      },
    }
    expect(recommend(registry, state, buildOverview(registry, state))[0]?.kind).toBe('continue')
  })
})
