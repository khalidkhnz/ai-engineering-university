import type { Repositories } from '../interfaces'
import { learnerBackupSchema, type LearnerBackup, type LearnerState } from '@/types/learner'
import { openLearnerDb, type LearnerDb } from './db'

const byKey = <T, K extends keyof T>(rows: T[], key: K) => Object.fromEntries(rows.map((r) => [r[key] as string, r])) as Record<string, T>

export function createLocalRepositories(db: LearnerDb = openLearnerDb()): Repositories {
  const tables = [db.lessons, db.attempts, db.exercises, db.bookmarks, db.notes, db.studyDays, db.practice]

  return {
    lessons: { put: async (p) => void (await db.lessons.put(p)), remove: (id) => db.lessons.delete(id) },
    attempts: { put: async (a) => void (await db.attempts.put(a)) },
    exercises: { put: async (s) => void (await db.exercises.put(s)) },
    bookmarks: { put: async (b) => void (await db.bookmarks.put(b)), remove: (id) => db.bookmarks.delete(id) },
    notes: { put: async (n) => void (await db.notes.put(n)), remove: (id) => db.notes.delete(id) },
    studyDays: { put: async (d) => void (await db.studyDays.put(d)) },
    practice: { put: async (r) => void (await db.practice.put(r)) },

    async loadState(): Promise<LearnerState> {
      const [lessons, attempts, exercises, bookmarks, notes, studyDays, practice] = await Promise.all([
        db.lessons.toArray(),
        db.attempts.orderBy('submittedAt').toArray(),
        db.exercises.toArray(),
        db.bookmarks.toArray(),
        db.notes.orderBy('updatedAt').reverse().toArray(),
        db.studyDays.toArray(),
        db.practice.toArray(),
      ])
      return {
        lessons: byKey(lessons, 'lessonId'),
        attempts,
        exercises: byKey(exercises, 'exerciseId'),
        bookmarks: byKey(bookmarks, 'lessonId'),
        notes,
        studyDays: byKey(studyDays, 'date'),
        practice: byKey(practice, 'itemId'),
      }
    },

    async exportBackup(): Promise<LearnerBackup> {
      const state = await this.loadState()
      return {
        format: 'ai-engineering-university-backup',
        schemaVersion: 1,
        exportedAt: Date.now(),
        lessons: Object.values(state.lessons),
        attempts: state.attempts,
        exercises: Object.values(state.exercises),
        bookmarks: Object.values(state.bookmarks),
        notes: state.notes,
        studyDays: Object.values(state.studyDays),
        practice: Object.values(state.practice),
      }
    },

    async importBackup(raw) {
      const backup = learnerBackupSchema.parse(raw)
      await db.transaction('rw', tables, async () => {
        await Promise.all(tables.map((t) => t.clear()))
        await db.lessons.bulkPut(backup.lessons)
        await db.attempts.bulkPut(backup.attempts)
        await db.exercises.bulkPut(backup.exercises)
        await db.bookmarks.bulkPut(backup.bookmarks)
        await db.notes.bulkPut(backup.notes)
        await db.studyDays.bulkPut(backup.studyDays)
        await db.practice.bulkPut(backup.practice)
      })
    },

    async clearAll() {
      await db.transaction('rw', tables, () => Promise.all(tables.map((t) => t.clear())))
    },
  }
}
