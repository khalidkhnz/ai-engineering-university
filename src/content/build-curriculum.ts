import type { z } from 'zod'
import type { PhaseDefinition } from './phases/types'
import {
  assessmentSchema,
  authoredModuleSchema,
  debuggingChallengeSchema,
  glossaryTermSchema,
  interviewQuestionSchema,
  moduleOutlineSchema,
  phaseSchema,
  projectSchema,
  systemDesignSchema,
  type Assessment,
  type DebuggingChallenge,
  type Exercise,
  type GlossaryTerm,
  type InterviewQuestion,
  type LessonMeta,
  type Phase,
  type Project,
  type SystemDesign,
} from './schema'

/** `outline` modules have only topics; `draft`/`published` have authored lessons. */
export type ModuleStatus = 'outline' | 'draft' | 'published'

export interface CurriculumLesson extends LessonMeta {
  moduleId: string
  moduleSlug: string
  index: number
}

export interface CurriculumModule {
  id: string
  slug: string
  title: string
  description: string
  phaseId: string
  order: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedHours: number
  prerequisites: string[]
  tags: string[]
  topics: string[]
  status: ModuleStatus
  version: number
  learningObjectives: string[]
  lessons: CurriculumLesson[]
  exercises: Exercise[]
  assessmentIds: string[]
  projectIds: string[]
  masteryAssessmentId?: string
}

export interface Curriculum {
  phases: Phase[]
  modules: CurriculumModule[]
  assessments: Assessment[]
  interviews: InterviewQuestion[]
  debugging: DebuggingChallenge[]
  glossary: GlossaryTerm[]
  projects: Project[]
  systemDesigns: SystemDesign[]
}

/** Raw inputs keyed by file path, exactly as `import.meta.glob` returns them. */
export interface CurriculumSources {
  phases: Record<string, PhaseDefinition>
  modules: Record<string, unknown>
  assessments: Record<string, unknown[]>
  interviews: Record<string, unknown[]>
  debugging: Record<string, unknown[]>
  glossary: Record<string, unknown[]>
  lessonFiles: string[]
  projects: unknown[]
  systemDesigns: unknown[]
}

export class CurriculumValidationError extends Error {
  readonly issues: string[]
  constructor(issues: string[]) {
    super(`Curriculum content is invalid:\n- ${issues.join('\n- ')}`)
    this.name = 'CurriculumValidationError'
    this.issues = issues
  }
}

/** `./modules/<phase>/<module>/module.ts` -> `./modules/<phase>/<module>` */
export const moduleDir = (path: string) => path.slice(0, path.lastIndexOf('/'))

export const lessonFilePath = (dir: string, lessonSlug: string) => `${dir}/lessons/${lessonSlug}.mdx`

function parse<S extends z.ZodType>(schema: S, value: unknown, where: string, issues: string[]): z.infer<S> | null {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  for (const issue of result.error.issues) {
    issues.push(`${where}: ${issue.path.join('.') || '(root)'} ${issue.message}`)
  }
  return null
}

function findDuplicates(ids: string[]): string[] {
  const seen = new Set<string>()
  const dupes = new Set<string>()
  for (const id of ids) (seen.has(id) ? dupes : seen).add(id)
  return [...dupes]
}

function findCycle(modules: CurriculumModule[]): string[] | null {
  const byId = new Map(modules.map((m) => [m.id, m]))
  const state = new Map<string, 'visiting' | 'done'>()
  const stack: string[] = []
  const visit = (id: string): string[] | null => {
    if (state.get(id) === 'done') return null
    if (state.get(id) === 'visiting') return [...stack.slice(stack.indexOf(id)), id]
    state.set(id, 'visiting')
    stack.push(id)
    for (const dep of byId.get(id)?.prerequisites ?? []) {
      const cycle = visit(dep)
      if (cycle) return cycle
    }
    stack.pop()
    state.set(id, 'done')
    return null
  }
  for (const m of modules) {
    const cycle = visit(m.id)
    if (cycle) return cycle
  }
  return null
}

export function buildCurriculum(sources: CurriculumSources): Curriculum {
  const issues: string[] = []

  const phaseEntries = Object.entries(sources.phases)
    .map(([path, def]) => {
      const phase = parse(phaseSchema, def.phase, path, issues)
      const outlines = def.modules.map((m, i) => parse(moduleOutlineSchema, m, `${path} modules[${i}]`, issues)).filter((m) => m !== null)
      return phase ? { phase, outlines } : null
    })
    .filter((p) => p !== null)
    .sort((a, b) => a.phase.order - b.phase.order)

  const phases = phaseEntries.map((p) => p.phase)
  const phaseIds = new Set(phases.map((p) => p.id))
  const lessonFiles = new Set(sources.lessonFiles)
  const claimedLessonFiles = new Set<string>()

  const authored = new Map<string, CurriculumModule>()
  for (const [path, raw] of Object.entries(sources.modules)) {
    const m = parse(authoredModuleSchema, raw, path, issues)
    if (!m) continue
    const dir = moduleDir(path)
    const expectedDir = `./modules/${m.phaseId}/${m.slug}`
    if (!dir.endsWith(expectedDir.slice(1))) {
      issues.push(`${path}: module folder must be ${expectedDir} (phaseId/slug)`)
    }
    for (const lesson of m.lessons) {
      const file = lessonFilePath(dir, lesson.slug)
      if (!lessonFiles.has(file)) issues.push(`${path}: lesson "${lesson.id}" has no file ${file}`)
      claimedLessonFiles.add(file)
    }
    const lessonIds = new Set(m.lessons.map((l) => l.id))
    for (const ex of m.exercises) {
      if (!lessonIds.has(ex.lessonId)) issues.push(`${path}: exercise "${ex.id}" points at unknown lesson "${ex.lessonId}"`)
    }
    if (m.masteryAssessmentId && !m.assessmentIds.includes(m.masteryAssessmentId)) {
      issues.push(`${path}: masteryAssessmentId "${m.masteryAssessmentId}" is not in assessmentIds`)
    }
    authored.set(m.id, {
      ...m,
      order: 0,
      topics: [],
      lessons: m.lessons.map((l, index) => ({ ...l, moduleId: m.id, moduleSlug: m.slug, index })),
    })
  }

  for (const file of lessonFiles) {
    if (!claimedLessonFiles.has(file)) issues.push(`${file}: lesson file is not listed in its module.ts`)
  }

  const modules: CurriculumModule[] = []
  const placed = new Set<string>()
  for (const { phase, outlines } of phaseEntries) {
    for (const outline of outlines) {
      if (outline.phaseId !== phase.id)
        issues.push(`module "${outline.id}" is listed in phase "${phase.id}" but declares phaseId "${outline.phaseId}"`)
      const full = authored.get(outline.id)
      if (full && full.phaseId !== outline.phaseId)
        issues.push(`module "${outline.id}": authored phaseId "${full.phaseId}" differs from roadmap phase "${outline.phaseId}"`)
      modules.push(
        full
          ? { ...full, topics: outline.topics, order: modules.length }
          : {
              ...outline,
              order: modules.length,
              status: 'outline',
              version: 1,
              learningObjectives: [],
              lessons: [],
              exercises: [],
              assessmentIds: [],
              projectIds: [],
            },
      )
      placed.add(outline.id)
    }
  }
  for (const m of authored.values()) {
    if (placed.has(m.id)) continue
    if (!phaseIds.has(m.phaseId)) issues.push(`module "${m.id}": unknown phaseId "${m.phaseId}"`)
    else issues.push(`module "${m.id}" is authored but missing from the roadmap outline of phase "${m.phaseId}"`)
  }

  const moduleIds = new Set(modules.map((m) => m.id))
  for (const m of modules) {
    for (const dep of m.prerequisites) {
      if (!moduleIds.has(dep)) issues.push(`module "${m.id}": unknown prerequisite "${dep}"`)
    }
  }
  const cycle = findCycle(modules)
  if (cycle) issues.push(`prerequisite cycle: ${cycle.join(' -> ')}`)

  const collect = <S extends z.ZodType>(schema: S, files: Record<string, unknown[]>) =>
    Object.entries(files).flatMap(([path, items]) =>
      items.map((item, i) => parse(schema, item, `${path}[${i}]`, issues)).filter((x) => x !== null),
    )

  const assessments = collect(assessmentSchema, sources.assessments)
  const interviews = collect(interviewQuestionSchema, sources.interviews)
  const debugging = collect(debuggingChallengeSchema, sources.debugging)
  const glossary = collect(glossaryTermSchema, sources.glossary).sort((a, b) => a.term.localeCompare(b.term))
  const projects = sources.projects
    .map((p, i) => parse(projectSchema, p, `projects[${i}]`, issues))
    .filter((p) => p !== null)
    .sort((a, b) => a.order - b.order)
  const systemDesigns = sources.systemDesigns
    .map((p, i) => parse(systemDesignSchema, p, `systemDesigns[${i}]`, issues))
    .filter((p) => p !== null)
    .sort((a, b) => a.order - b.order)

  const assessmentById = new Map(assessments.map((a) => [a.id, a]))
  for (const m of modules) {
    for (const aid of m.assessmentIds) {
      const a = assessmentById.get(aid)
      if (!a) issues.push(`module "${m.id}": unknown assessment "${aid}"`)
      else if (a.moduleId !== m.id) issues.push(`assessment "${aid}" belongs to "${a.moduleId}" but is listed by "${m.id}"`)
    }
  }
  for (const a of assessments) {
    if (!moduleIds.has(a.moduleId)) issues.push(`assessment "${a.id}": unknown module "${a.moduleId}"`)
    for (const dupe of findDuplicates(a.questions.map((q) => q.id))) issues.push(`assessment "${a.id}": duplicate question id "${dupe}"`)
    for (const q of a.questions) {
      if (q.type !== 'single' && q.type !== 'multiple') continue
      const optionIds = new Set(q.options.map((o) => o.id))
      const correct = q.type === 'single' ? [q.correct] : q.correct
      for (const c of correct)
        if (!optionIds.has(c)) issues.push(`assessment "${a.id}" question "${q.id}": correct option "${c}" does not exist`)
    }
  }
  for (const item of [...interviews, ...debugging]) {
    if (!moduleIds.has(item.moduleId)) issues.push(`"${item.id}": unknown module "${item.moduleId}"`)
  }
  for (const term of glossary) {
    for (const mid of term.moduleIds) if (!moduleIds.has(mid)) issues.push(`glossary "${term.id}": unknown module "${mid}"`)
  }
  for (const p of projects) {
    for (const pid of p.phaseIds) if (!phaseIds.has(pid)) issues.push(`project "${p.id}": unknown phase "${pid}"`)
    for (const mid of p.moduleIds) if (!moduleIds.has(mid)) issues.push(`project "${p.id}": unknown module "${mid}"`)
  }

  const idGroups: [string, string[]][] = [
    ['phase', phases.map((p) => p.id)],
    ['module', modules.map((m) => m.id)],
    ['module slug', modules.map((m) => m.slug)],
    ['lesson', modules.flatMap((m) => m.lessons.map((l) => l.id))],
    ['exercise', modules.flatMap((m) => m.exercises.map((e) => e.id))],
    ['assessment', assessments.map((a) => a.id)],
    ['interview question', interviews.map((q) => q.id)],
    ['debugging challenge', debugging.map((d) => d.id)],
    ['glossary term', glossary.map((g) => g.id)],
    ['project', projects.map((p) => p.id)],
    ['system design', systemDesigns.map((s) => s.id)],
  ]
  for (const [kind, ids] of idGroups) {
    for (const dupe of findDuplicates(ids)) issues.push(`duplicate ${kind} id "${dupe}"`)
  }
  for (const m of modules) {
    for (const dupe of findDuplicates(m.lessons.map((l) => l.slug))) issues.push(`module "${m.id}": duplicate lesson slug "${dupe}"`)
  }

  if (issues.length > 0) throw new CurriculumValidationError(issues)

  return { phases, modules, assessments, interviews, debugging, glossary, projects, systemDesigns }
}
