import type { CurriculumSources } from '@/content/build-curriculum'
import type { PhaseDefinition } from '@/content/phases/types'

export function phase(id: string, order: number, modules: PhaseDefinition['modules']): PhaseDefinition {
  return { phase: { id, order, title: id, summary: 's', outcome: 'o' }, modules }
}

export function outline(id: string, phaseId: string, prerequisites: string[] = []) {
  return {
    id,
    slug: id,
    phaseId,
    title: id,
    description: 'd',
    difficulty: 'beginner' as const,
    estimatedHours: 1,
    prerequisites,
    topics: ['t'],
  }
}

export function authored(id: string, phaseId: string, lessonSlugs: string[], extra: Record<string, unknown> = {}) {
  return {
    id,
    slug: id,
    phaseId,
    title: id,
    description: 'd',
    difficulty: 'beginner',
    estimatedHours: 1,
    version: 1,
    status: 'published',
    learningObjectives: ['o'],
    lessons: lessonSlugs.map((s) => ({
      id: `${id}-${s}`,
      slug: s,
      title: s,
      summary: 's',
      estimatedMinutes: 5,
      version: 1,
      objectives: ['o'],
    })),
    ...extra,
  }
}

export function sources(overrides: Partial<CurriculumSources> = {}): CurriculumSources {
  return {
    phases: { './phases/01-a.ts': phase('a', 1, [outline('m1', 'a'), outline('m2', 'a', ['m1'])]) },
    modules: {},
    assessments: {},
    interviews: {},
    debugging: {},
    glossary: {},
    lessonFiles: [],
    projects: [],
    systemDesigns: [],
    ...overrides,
  }
}
