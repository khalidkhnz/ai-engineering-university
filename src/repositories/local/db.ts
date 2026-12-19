import { Dexie, type EntityTable } from 'dexie'
import type { AssessmentAttempt, Bookmark, ExerciseSubmission, LessonProgress, Note, PracticeRecord, StudyDay } from '@/types/learner'

export type LearnerDb = Dexie & {
  lessons: EntityTable<LessonProgress, 'lessonId'>
  attempts: EntityTable<AssessmentAttempt, 'id'>
  exercises: EntityTable<ExerciseSubmission, 'exerciseId'>
  bookmarks: EntityTable<Bookmark, 'lessonId'>
  notes: EntityTable<Note, 'id'>
  studyDays: EntityTable<StudyDay, 'date'>
  practice: EntityTable<PracticeRecord, 'itemId'>
}

export const LEARNER_DB_NAME = 'ai-engineering-university'

// Add a new db.version(n) block for schema changes; never edit an existing one,
// or browsers that already have the old schema will lose data.
export function openLearnerDb(name = LEARNER_DB_NAME): LearnerDb {
  const db = new Dexie(name) as LearnerDb
  db.version(1).stores({
    lessons: 'lessonId, moduleId, status, lastVisitedAt',
    attempts: 'id, assessmentId, moduleId, submittedAt',
    exercises: 'exerciseId, moduleId',
    bookmarks: 'lessonId, createdAt',
    notes: 'id, lessonId, updatedAt',
    studyDays: 'date',
    practice: 'itemId, kind',
  })
  return db
}
