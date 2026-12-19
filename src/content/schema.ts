import { z } from 'zod'

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'ids and slugs must be kebab-case')

export const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced'])

/** `draft` = outline only, nothing to study yet. `published` = complete and reviewed. */
export const contentStatusSchema = z.enum(['draft', 'published'])

export const competencySchema = z.enum([
  'conceptual',
  'technical-accuracy',
  'implementation',
  'architecture',
  'security',
  'performance',
  'communication',
])

export const resourceSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  kind: z.enum(['paper', 'docs', 'article', 'video', 'repo', 'book', 'spec', 'course']),
  note: z.string().optional(),
})

export const phaseSchema = z.object({
  id,
  order: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string().min(1),
  outcome: z.string().min(1),
})

export const lessonMetaSchema = z.object({
  id,
  slug: id,
  title: z.string().min(1),
  summary: z.string().min(1),
  estimatedMinutes: z.number().int().positive(),
  version: z.number().int().positive(),
  objectives: z.array(z.string().min(1)).min(1),
  keyConcepts: z.array(z.string().min(1)).default([]),
  resources: z.array(resourceSchema).default([]),
})

export const exerciseSchema = z.object({
  id,
  lessonId: id,
  title: z.string().min(1),
  summary: z.string().min(1),
  difficulty: difficultySchema,
  competencies: z.array(competencySchema).min(1),
})

const moduleBase = {
  id,
  slug: id,
  title: z.string().min(1),
  description: z.string().min(1),
  phaseId: id,
  difficulty: difficultySchema,
  estimatedHours: z.number().positive(),
  prerequisites: z.array(id).default([]),
  tags: z.array(z.string()).default([]),
}

/** A module that exists in the roadmap but has no lessons written yet. */
export const moduleOutlineSchema = z.object({
  ...moduleBase,
  topics: z.array(z.string().min(1)).min(1),
})

/** A module with authored lessons; overrides the outline that has the same id. */
export const authoredModuleSchema = z.object({
  ...moduleBase,
  version: z.number().int().positive(),
  status: contentStatusSchema,
  learningObjectives: z.array(z.string().min(1)).min(1),
  lessons: z.array(lessonMetaSchema).min(1),
  exercises: z.array(exerciseSchema).default([]),
  assessmentIds: z.array(id).default([]),
  projectIds: z.array(id).default([]),
  /** Assessment whose best score drives the module's mastery status. */
  masteryAssessmentId: id.optional(),
})

const questionBase = {
  id,
  prompt: z.string().min(1),
  competency: competencySchema,
  explanation: z.string().min(1),
  points: z.number().positive().default(1),
}

const option = z.object({ id: z.string().min(1), label: z.string().min(1) })

export const questionSchema = z.discriminatedUnion('type', [
  z.object({
    ...questionBase,
    type: z.literal('single'),
    options: z.array(option).min(2),
    correct: z.string().min(1),
  }),
  z.object({
    ...questionBase,
    type: z.literal('multiple'),
    options: z.array(option).min(2),
    correct: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    ...questionBase,
    type: z.literal('true-false'),
    correct: z.boolean(),
  }),
  z.object({
    ...questionBase,
    // Free text cannot be graded reliably without an LLM, so the learner
    // grades it against the criteria after submitting.
    type: z.enum(['short-answer', 'scenario']),
    scenario: z.string().optional(),
    criteria: z.array(z.string().min(1)).min(1),
    modelAnswer: z.string().min(1),
  }),
])

export const assessmentSchema = z.object({
  id,
  moduleId: id,
  title: z.string().min(1),
  kind: z.enum(['knowledge-check', 'module-exam']),
  description: z.string().min(1),
  passingScore: z.number().min(0).max(1).default(0.7),
  version: z.number().int().positive(),
  questions: z.array(questionSchema).min(1),
})

export const interviewQuestionSchema = z.object({
  id,
  moduleId: id,
  role: z.array(z.enum(['ai-engineer', 'llm-engineer', 'agentic-ai-engineer', 'applied-ai-engineer', 'ai-architect'])).min(1),
  difficulty: difficultySchema,
  category: z.enum(['conceptual', 'coding', 'system-design', 'debugging', 'scenario']),
  question: z.string().min(1),
  hints: z.array(z.string()).default([]),
  followUps: z.array(z.string()).default([]),
  criteria: z.array(z.string().min(1)).min(1),
  modelAnswer: z.string().min(1),
})

export const debuggingChallengeSchema = z.object({
  id,
  moduleId: id,
  title: z.string().min(1),
  difficulty: difficultySchema,
  context: z.string().min(1),
  symptoms: z.array(z.string().min(1)).min(1),
  code: z.string().optional(),
  codeLanguage: z.string().default('python'),
  rootCause: z.string().min(1),
  fix: z.string().min(1),
  lesson: z.string().min(1),
})

export const glossaryTermSchema = z.object({
  id,
  term: z.string().min(1),
  definition: z.string().min(1),
  moduleIds: z.array(id).default([]),
  aliases: z.array(z.string()).default([]),
})

/** Projects and system designs are outlines until their full brief is written. */
export const projectSchema = z.object({
  id,
  order: z.number().int().positive(),
  title: z.string().min(1),
  status: contentStatusSchema,
  problem: z.string().min(1),
  phaseIds: z.array(id).min(1),
  moduleIds: z.array(id).default([]),
  skills: z.array(z.string()).default([]),
})

export const systemDesignSchema = z.object({
  id,
  order: z.number().int().positive(),
  title: z.string().min(1),
  status: contentStatusSchema,
  prompt: z.string().min(1),
  focus: z.array(z.string()).default([]),
})

export type Difficulty = z.infer<typeof difficultySchema>
export type ContentStatus = z.infer<typeof contentStatusSchema>
export type Competency = z.infer<typeof competencySchema>
export type Resource = z.infer<typeof resourceSchema>
export type Phase = z.infer<typeof phaseSchema>
export type LessonMeta = z.infer<typeof lessonMetaSchema>
export type Exercise = z.infer<typeof exerciseSchema>
export type ModuleOutline = z.infer<typeof moduleOutlineSchema>
export type AuthoredModule = z.infer<typeof authoredModuleSchema>
export type Question = z.infer<typeof questionSchema>
export type Assessment = z.infer<typeof assessmentSchema>
export type InterviewQuestion = z.infer<typeof interviewQuestionSchema>
export type DebuggingChallenge = z.infer<typeof debuggingChallengeSchema>
export type GlossaryTerm = z.infer<typeof glossaryTermSchema>
export type Project = z.infer<typeof projectSchema>
export type SystemDesign = z.infer<typeof systemDesignSchema>

export type ModuleInput = z.input<typeof authoredModuleSchema>
export type AssessmentInput = z.input<typeof assessmentSchema>
