import type {
  AssessmentAttempt,
  Bookmark,
  ExerciseSubmission,
  LearnerBackup,
  LearnerState,
  LessonProgress,
  Note,
  PracticeRecord,
  StudyDay,
} from '@/types/learner'

// Storage-agnostic contracts. The app only talks to these, so IndexedDB can later
// be swapped for an HTTP backend without touching stores, services or components.

export interface LessonProgressRepository {
  put(progress: LessonProgress): Promise<void>
  remove(lessonId: string): Promise<void>
}

export interface AttemptRepository {
  put(attempt: AssessmentAttempt): Promise<void>
}

export interface ExerciseRepository {
  put(submission: ExerciseSubmission): Promise<void>
}

export interface BookmarkRepository {
  put(bookmark: Bookmark): Promise<void>
  remove(lessonId: string): Promise<void>
}

export interface NoteRepository {
  put(note: Note): Promise<void>
  remove(id: string): Promise<void>
}

export interface StudyDayRepository {
  put(day: StudyDay): Promise<void>
}

export interface PracticeRepository {
  put(record: PracticeRecord): Promise<void>
}

export interface Repositories {
  lessons: LessonProgressRepository
  attempts: AttemptRepository
  exercises: ExerciseRepository
  bookmarks: BookmarkRepository
  notes: NoteRepository
  studyDays: StudyDayRepository
  practice: PracticeRepository
  loadState(): Promise<LearnerState>
  exportBackup(): Promise<LearnerBackup>
  /** Replaces all learner data with the backup's contents. */
  importBackup(backup: LearnerBackup): Promise<void>
  clearAll(): Promise<void>
}
