import { create } from 'zustand'
import type { CurriculumLesson } from '@/content/build-curriculum'
import type { Assessment } from '@/content/schema'
import { toLocalDate } from '@/lib/dates'
import { newId } from '@/lib/ids'
import { getRepositories, type Repositories } from '@/repositories'
import { scoreAssessment } from '@/services/assessments/scoring'
import {
  emptyLearnerState,
  type Answer,
  type AssessmentAttempt,
  type ExerciseSubmission,
  type LearnerBackup,
  type LearnerState,
  type Note,
  type PracticeRecord,
  type SelfGrade,
  type StudyDay,
} from '@/types/learner'

export interface LearningStore extends LearnerState {
  hydrated: boolean
  /** Last persistence failure, shown to the learner instead of failing silently. */
  error: string | null
  hydrate(): Promise<void>
  dismissError(): void
  visitLesson(lesson: CurriculumLesson): Promise<void>
  setReadProgress(lessonId: string, ratio: number): Promise<void>
  addStudyTime(lessonId: string | undefined, seconds: number): Promise<void>
  setLessonCompleted(lesson: CurriculumLesson, completed: boolean): Promise<void>
  toggleBookmark(lessonId: string): Promise<void>
  saveNote(input: { id?: string; lessonId?: string; title: string; body: string }): Promise<Note>
  deleteNote(id: string): Promise<void>
  submitAttempt(assessment: Assessment, answers: Record<string, Answer>, startedAt: number): Promise<AssessmentAttempt>
  gradeAnswer(assessment: Assessment, attemptId: string, questionId: string, grade: SelfGrade): Promise<void>
  saveExercise(submission: Omit<ExerciseSubmission, 'updatedAt'>): Promise<void>
  savePractice(record: Omit<PracticeRecord, 'updatedAt'>): Promise<void>
  exportBackup(): Promise<LearnerBackup>
  importBackup(backup: LearnerBackup): Promise<void>
  resetAll(): Promise<void>
}

export function createLearningStore(repos: Repositories, now: () => number = Date.now) {
  return create<LearningStore>()((set, get) => {
    // State updates first so the UI is instant; a failed write is surfaced, not swallowed.
    const persist = async (write: () => Promise<void>) => {
      try {
        await write()
      } catch (e) {
        set({ error: e instanceof Error ? e.message : String(e) })
      }
    }

    const bumpDay = (patch: (d: StudyDay) => StudyDay) => {
      const date = toLocalDate(now())
      const day = patch(get().studyDays[date] ?? { date, seconds: 0, lessonsCompleted: 0, assessmentsTaken: 0 })
      set((s) => ({ studyDays: { ...s.studyDays, [date]: day } }))
      return persist(() => repos.studyDays.put(day))
    }

    return {
      ...emptyLearnerState(),
      hydrated: false,
      error: null,

      async hydrate() {
        try {
          set({ ...(await repos.loadState()), hydrated: true, error: null })
        } catch (e) {
          set({ hydrated: true, error: `Could not load your saved progress: ${e instanceof Error ? e.message : String(e)}` })
        }
      },

      dismissError: () => set({ error: null }),

      async visitLesson(lesson) {
        const t = now()
        const existing = get().lessons[lesson.id]
        const progress = existing
          ? { ...existing, lastVisitedAt: t }
          : {
              lessonId: lesson.id,
              moduleId: lesson.moduleId,
              status: 'in-progress' as const,
              contentVersion: lesson.version,
              startedAt: t,
              lastVisitedAt: t,
              readProgress: 0,
              secondsSpent: 0,
            }
        set((s) => ({ lessons: { ...s.lessons, [lesson.id]: progress } }))
        await persist(() => repos.lessons.put(progress))
      },

      async setReadProgress(lessonId, ratio) {
        const existing = get().lessons[lessonId]
        if (!existing || ratio <= existing.readProgress) return
        const progress = { ...existing, readProgress: Math.min(1, ratio) }
        set((s) => ({ lessons: { ...s.lessons, [lessonId]: progress } }))
        await persist(() => repos.lessons.put(progress))
      },

      async addStudyTime(lessonId, seconds) {
        if (seconds <= 0) return
        const existing = lessonId ? get().lessons[lessonId] : undefined
        if (existing) {
          const progress = { ...existing, secondsSpent: existing.secondsSpent + seconds }
          set((s) => ({ lessons: { ...s.lessons, [existing.lessonId]: progress } }))
          await persist(() => repos.lessons.put(progress))
        }
        await bumpDay((d) => ({ ...d, seconds: d.seconds + seconds }))
      },

      async setLessonCompleted(lesson, completed) {
        const t = now()
        const existing = get().lessons[lesson.id]
        const base = existing ?? {
          lessonId: lesson.id,
          moduleId: lesson.moduleId,
          startedAt: t,
          lastVisitedAt: t,
          readProgress: 0,
          secondsSpent: 0,
          contentVersion: lesson.version,
          status: 'in-progress' as const,
        }
        const progress = completed
          ? { ...base, status: 'completed' as const, completedAt: t, contentVersion: lesson.version }
          : { ...base, status: 'in-progress' as const, completedAt: undefined }
        set((s) => ({ lessons: { ...s.lessons, [lesson.id]: progress } }))
        await persist(() => repos.lessons.put(progress))
        if (completed && existing?.status !== 'completed') await bumpDay((d) => ({ ...d, lessonsCompleted: d.lessonsCompleted + 1 }))
      },

      async toggleBookmark(lessonId) {
        if (get().bookmarks[lessonId]) {
          set((s) => {
            const { [lessonId]: _removed, ...rest } = s.bookmarks
            return { bookmarks: rest }
          })
          await persist(() => repos.bookmarks.remove(lessonId))
        } else {
          const bookmark = { lessonId, createdAt: now() }
          set((s) => ({ bookmarks: { ...s.bookmarks, [lessonId]: bookmark } }))
          await persist(() => repos.bookmarks.put(bookmark))
        }
      },

      async saveNote({ id, lessonId, title, body }) {
        const t = now()
        const existing = id ? get().notes.find((n) => n.id === id) : undefined
        const note: Note = existing
          ? { ...existing, title, body, updatedAt: t }
          : { id: newId(), lessonId, title, body, createdAt: t, updatedAt: t }
        set((s) => ({ notes: [note, ...s.notes.filter((n) => n.id !== note.id)] }))
        await persist(() => repos.notes.put(note))
        return note
      },

      async deleteNote(id) {
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }))
        await persist(() => repos.notes.remove(id))
      },

      async submitAttempt(assessment, answers, startedAt) {
        const score = scoreAssessment(assessment, answers, {})
        const attempt: AssessmentAttempt = {
          id: newId(),
          assessmentId: assessment.id,
          moduleId: assessment.moduleId,
          assessmentVersion: assessment.version,
          startedAt,
          submittedAt: now(),
          answers,
          selfGrades: {},
          ...score,
        }
        set((s) => ({ attempts: [...s.attempts, attempt] }))
        await persist(() => repos.attempts.put(attempt))
        await bumpDay((d) => ({ ...d, assessmentsTaken: d.assessmentsTaken + 1 }))
        return attempt
      },

      async gradeAnswer(assessment, attemptId, questionId, grade) {
        const attempt = get().attempts.find((a) => a.id === attemptId)
        if (!attempt) return
        const selfGrades = { ...attempt.selfGrades, [questionId]: grade }
        const updated = { ...attempt, selfGrades, ...scoreAssessment(assessment, attempt.answers, selfGrades) }
        set((s) => ({ attempts: s.attempts.map((a) => (a.id === attemptId ? updated : a)) }))
        await persist(() => repos.attempts.put(updated))
      },

      async saveExercise(input) {
        const submission = { ...input, updatedAt: now() }
        set((s) => ({ exercises: { ...s.exercises, [submission.exerciseId]: submission } }))
        await persist(() => repos.exercises.put(submission))
      },

      async savePractice(input) {
        const record = { ...input, updatedAt: now() }
        set((s) => ({ practice: { ...s.practice, [record.itemId]: record } }))
        await persist(() => repos.practice.put(record))
      },

      exportBackup: () => repos.exportBackup(),

      async importBackup(backup) {
        await repos.importBackup(backup)
        set({ ...(await repos.loadState()), error: null })
      },

      async resetAll() {
        await repos.clearAll()
        set({ ...emptyLearnerState(), error: null })
      },
    }
  })
}

export const useLearningStore = createLearningStore(getRepositories())
