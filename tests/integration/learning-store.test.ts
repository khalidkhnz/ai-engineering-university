import { describe, expect, it } from 'vitest'
import { registry } from '@/content/registry'
import type { Repositories } from '@/repositories'
import { openLearnerDb } from '@/repositories/local/db'
import { createLocalRepositories } from '@/repositories/local'
import { createLearningStore } from '@/stores/learning-store'

let dbCounter = 0
const freshRepos = () => createLocalRepositories(openLearnerDb(`test-db-${++dbCounter}`))
const lesson = registry.lessons[0]!
const exam = registry.getAssessment('attn-exam')!

describe('learning store with IndexedDB persistence', () => {
  it('persists lesson completion, bookmarks and notes across a reload', async () => {
    const repos = freshRepos()
    const store = createLearningStore(repos)
    await store.getState().hydrate()
    await store.getState().visitLesson(lesson)
    await store.getState().setLessonCompleted(lesson, true)
    await store.getState().toggleBookmark(lesson.id)
    const note = await store.getState().saveNote({ lessonId: lesson.id, title: 'Scaling', body: 'variance is d_k' })

    const reloaded = createLearningStore(repos) // simulates a page reload
    await reloaded.getState().hydrate()
    const s = reloaded.getState()
    expect(s.lessons[lesson.id]).toMatchObject({ status: 'completed', contentVersion: lesson.version })
    expect(s.bookmarks[lesson.id]).toBeDefined()
    expect(s.notes).toEqual([note])
    const today = Object.values(s.studyDays)[0]
    expect(today?.lessonsCompleted).toBe(1)
  })

  it('un-completes a lesson and removes bookmarks and notes', async () => {
    const repos = freshRepos()
    const store = createLearningStore(repos)
    await store.getState().hydrate()
    await store.getState().setLessonCompleted(lesson, true)
    await store.getState().setLessonCompleted(lesson, false)
    await store.getState().toggleBookmark(lesson.id)
    await store.getState().toggleBookmark(lesson.id)
    const note = await store.getState().saveNote({ title: 't', body: 'b' })
    await store.getState().saveNote({ id: note.id, title: 't2', body: 'edited' })
    expect(store.getState().notes).toHaveLength(1)
    await store.getState().deleteNote(note.id)

    const reloaded = createLearningStore(repos)
    await reloaded.getState().hydrate()
    expect(reloaded.getState().lessons[lesson.id]?.status).toBe('in-progress')
    expect(reloaded.getState().bookmarks).toEqual({})
    expect(reloaded.getState().notes).toEqual([])
  })

  it('scores attempts, then re-scores when written answers are self-graded', async () => {
    const store = createLearningStore(freshRepos())
    await store.getState().hydrate()
    const answers = Object.fromEntries(
      exam.questions.map((q) => {
        if (q.type === 'single') return [q.id, { kind: 'single' as const, optionId: q.correct }]
        if (q.type === 'multiple') return [q.id, { kind: 'multiple' as const, optionIds: q.correct }]
        if (q.type === 'true-false') return [q.id, { kind: 'boolean' as const, value: q.correct }]
        return [q.id, { kind: 'text' as const, value: 'my reasoning' }]
      }),
    )
    const attempt = await store.getState().submitAttempt(exam, answers, Date.now())
    expect(attempt.pendingSelfGrade).toBe(true)
    for (const q of exam.questions) {
      if (q.type === 'short-answer' || q.type === 'scenario') await store.getState().gradeAnswer(exam, attempt.id, q.id, 1)
    }
    const graded = store.getState().attempts.find((a) => a.id === attempt.id)!
    expect(graded.pendingSelfGrade).toBe(false)
    expect(graded.total.earned).toBe(graded.total.max)
  })

  it('round-trips a backup and rejects invalid ones', async () => {
    const repos = freshRepos()
    const store = createLearningStore(repos)
    await store.getState().hydrate()
    await store.getState().setLessonCompleted(lesson, true)
    const backup = await store.getState().exportBackup()

    const other = createLearningStore(freshRepos())
    await other.getState().hydrate()
    await other.getState().importBackup(backup)
    expect(other.getState().lessons[lesson.id]?.status).toBe('completed')
    await expect(other.getState().importBackup({ ...backup, format: 'nope' } as never)).rejects.toThrow()

    await other.getState().resetAll()
    expect(other.getState().lessons).toEqual({})
  })

  it('surfaces persistence failures instead of swallowing them', async () => {
    const repos = freshRepos()
    const failing: Repositories = {
      ...repos,
      bookmarks: { put: () => Promise.reject(new Error('quota exceeded')), remove: repos.bookmarks.remove },
    }
    const store = createLearningStore(failing)
    await store.getState().hydrate()
    await store.getState().toggleBookmark(lesson.id)
    expect(store.getState().error).toBe('quota exceeded')
  })
})
