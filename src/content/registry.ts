import type { MDXContent } from 'mdx/types'
import { buildCurriculum, lessonFilePath, moduleDir, type CurriculumLesson, type CurriculumModule } from './build-curriculum'
import type { PhaseDefinition } from './phases/types'
import projects from './projects'
import systemDesigns from './system-design'

// Metadata is eager (small); lesson bodies stay lazy so each lesson is its own chunk.
const curriculum = buildCurriculum({
  phases: import.meta.glob<PhaseDefinition>('./phases/[0-9]*.ts', { eager: true, import: 'default' }),
  modules: import.meta.glob<unknown>('./modules/*/*/module.ts', { eager: true, import: 'default' }),
  assessments: import.meta.glob<unknown[]>('./modules/*/*/assessments.ts', { eager: true, import: 'default' }),
  interviews: import.meta.glob<unknown[]>('./modules/*/*/interviews.ts', { eager: true, import: 'default' }),
  debugging: import.meta.glob<unknown[]>('./modules/*/*/debugging.ts', { eager: true, import: 'default' }),
  glossary: import.meta.glob<unknown[]>('./modules/*/*/glossary.ts', { eager: true, import: 'default' }),
  lessonFiles: Object.keys(import.meta.glob('./modules/*/*/lessons/*.mdx')),
  projects,
  systemDesigns,
})

const lessonLoaders = import.meta.glob<{ default: MDXContent }>('./modules/*/*/lessons/*.mdx')
const lessonSources = import.meta.glob<string>('./modules/*/*/lessons/*.mdx', { query: '?raw', import: 'default' })

const moduleById = new Map(curriculum.modules.map((m) => [m.id, m]))
const moduleBySlug = new Map(curriculum.modules.map((m) => [m.slug, m]))
const lessonById = new Map(curriculum.modules.flatMap((m) => m.lessons.map((l) => [l.id, l] as const)))
const assessmentById = new Map(curriculum.assessments.map((a) => [a.id, a]))
const exerciseById = new Map(curriculum.modules.flatMap((m) => m.exercises.map((e) => [e.id, e] as const)))
const allLessons: CurriculumLesson[] = curriculum.modules.flatMap((m) => m.lessons)

function lessonPath(lesson: CurriculumLesson): string {
  const mod = moduleById.get(lesson.moduleId)
  if (!mod) throw new Error(`Unknown module ${lesson.moduleId}`)
  return lessonFilePath(moduleDir(`./modules/${mod.phaseId}/${mod.slug}/module.ts`), lesson.slug)
}

export const registry = {
  ...curriculum,
  lessons: allLessons,
  getModule: (id: string) => moduleById.get(id),
  getModuleBySlug: (slug: string) => moduleBySlug.get(slug),
  getLesson: (id: string) => lessonById.get(id),
  getLessonBySlug: (moduleSlug: string, lessonSlug: string) => moduleBySlug.get(moduleSlug)?.lessons.find((l) => l.slug === lessonSlug),
  getAssessment: (id: string) => assessmentById.get(id),
  getExercise: (id: string) => exerciseById.get(id),
  getPhase: (id: string) => curriculum.phases.find((p) => p.id === id),
  modulesInPhase: (phaseId: string): CurriculumModule[] => curriculum.modules.filter((m) => m.phaseId === phaseId),
  /** Neighbours across module boundaries, in roadmap order, skipping outline modules. */
  adjacentLessons: (lessonId: string) => {
    const i = allLessons.findIndex((l) => l.id === lessonId)
    return { previous: i > 0 ? allLessons[i - 1] : undefined, next: i >= 0 ? allLessons[i + 1] : undefined }
  },
  loadLesson: async (lesson: CurriculumLesson): Promise<MDXContent> => {
    const loader = lessonLoaders[lessonPath(lesson)]
    if (!loader) throw new Error(`No content file for lesson ${lesson.id}`)
    return (await loader()).default
  },
  loadLessonSource: async (lesson: CurriculumLesson): Promise<string> => {
    const loader = lessonSources[lessonPath(lesson)]
    if (!loader) throw new Error(`No content file for lesson ${lesson.id}`)
    return loader()
  },
}

export type Registry = typeof registry
export type { CurriculumLesson, CurriculumModule }
