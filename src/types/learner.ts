import { z } from 'zod'
import { competencySchema } from '@/content/schema'

// Learner data is keyed by stable content ids (never titles or file names), so
// content can be renamed or reordered without losing progress.

export const lessonProgressSchema = z.object({
  lessonId: z.string(),
  moduleId: z.string(),
  status: z.enum(['in-progress', 'completed']),
  /** Lesson version the learner last completed; lets the UI flag rewritten lessons. */
  contentVersion: z.number().int(),
  startedAt: z.number(),
  completedAt: z.number().optional(),
  lastVisitedAt: z.number(),
  readProgress: z.number().min(0).max(1),
  secondsSpent: z.number().min(0),
})

export const answerSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('single'), optionId: z.string() }),
  z.object({ kind: z.literal('multiple'), optionIds: z.array(z.string()) }),
  z.object({ kind: z.literal('boolean'), value: z.boolean() }),
  z.object({ kind: z.literal('text'), value: z.string() }),
])

/** Self-grade for free-text answers: missed, partially right, fully right. */
export const selfGradeSchema = z.union([z.literal(0), z.literal(0.5), z.literal(1)])

const scoreSchema = z.object({ earned: z.number(), max: z.number() })

export const assessmentAttemptSchema = z.object({
  id: z.string(),
  assessmentId: z.string(),
  moduleId: z.string(),
  assessmentVersion: z.number().int(),
  startedAt: z.number(),
  submittedAt: z.number(),
  answers: z.record(z.string(), answerSchema),
  selfGrades: z.record(z.string(), selfGradeSchema),
  /** True until every free-text answer has a self-grade; the score is provisional until then. */
  pendingSelfGrade: z.boolean(),
  total: scoreSchema,
  byCompetency: z.partialRecord(competencySchema, scoreSchema),
})

export const exerciseSubmissionSchema = z.object({
  exerciseId: z.string(),
  moduleId: z.string(),
  status: z.enum(['in-progress', 'done']),
  implementation: z.string(),
  notes: z.string(),
  repoUrl: z.string(),
  selfScore: z.number().int().min(1).max(5).optional(),
  updatedAt: z.number(),
})

export const bookmarkSchema = z.object({
  lessonId: z.string(),
  createdAt: z.number(),
})

export const noteSchema = z.object({
  id: z.string(),
  lessonId: z.string().optional(),
  title: z.string(),
  body: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const studyDaySchema = z.object({
  /** Local calendar date, YYYY-MM-DD. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seconds: z.number().min(0),
  lessonsCompleted: z.number().int().min(0),
  assessmentsTaken: z.number().int().min(0),
})

export const practiceRecordSchema = z.object({
  /** Interview question or debugging challenge id. */
  itemId: z.string(),
  kind: z.enum(['interview', 'debugging']),
  response: z.string(),
  secondary: z.string(),
  revealed: z.boolean(),
  selfGrade: selfGradeSchema.optional(),
  updatedAt: z.number(),
})

export const learnerBackupSchema = z.object({
  format: z.literal('ai-engineering-university-backup'),
  schemaVersion: z.literal(1),
  exportedAt: z.number(),
  lessons: z.array(lessonProgressSchema),
  attempts: z.array(assessmentAttemptSchema),
  exercises: z.array(exerciseSubmissionSchema),
  bookmarks: z.array(bookmarkSchema),
  notes: z.array(noteSchema),
  studyDays: z.array(studyDaySchema),
  practice: z.array(practiceRecordSchema),
})

export type LessonProgress = z.infer<typeof lessonProgressSchema>
export type Answer = z.infer<typeof answerSchema>
export type SelfGrade = z.infer<typeof selfGradeSchema>
export type AssessmentAttempt = z.infer<typeof assessmentAttemptSchema>
export type ExerciseSubmission = z.infer<typeof exerciseSubmissionSchema>
export type Bookmark = z.infer<typeof bookmarkSchema>
export type Note = z.infer<typeof noteSchema>
export type StudyDay = z.infer<typeof studyDaySchema>
export type PracticeRecord = z.infer<typeof practiceRecordSchema>
export type LearnerBackup = z.infer<typeof learnerBackupSchema>

/** Everything the services need to derive progress, mastery and analytics. */
export interface LearnerState {
  lessons: Record<string, LessonProgress>
  attempts: AssessmentAttempt[]
  exercises: Record<string, ExerciseSubmission>
  bookmarks: Record<string, Bookmark>
  notes: Note[]
  studyDays: Record<string, StudyDay>
  practice: Record<string, PracticeRecord>
}

export const emptyLearnerState = (): LearnerState => ({
  lessons: {},
  attempts: [],
  exercises: {},
  bookmarks: {},
  notes: [],
  studyDays: {},
  practice: {},
})
