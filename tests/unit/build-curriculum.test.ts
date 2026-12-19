import { describe, expect, it } from 'vitest'
import { buildCurriculum, CurriculumValidationError } from '@/content/build-curriculum'
import { authored, outline, phase, sources } from '../fixtures'

const issuesOf = (fn: () => unknown): string[] => {
  try {
    fn()
  } catch (e) {
    if (e instanceof CurriculumValidationError) return e.issues
    throw e
  }
  return []
}

describe('buildCurriculum', () => {
  it('builds outline modules in roadmap order', () => {
    const c = buildCurriculum(sources())
    expect(c.modules.map((m) => [m.id, m.status, m.order])).toEqual([
      ['m1', 'outline', 0],
      ['m2', 'outline', 1],
    ])
  })

  it('replaces an outline with its authored module and keeps the roadmap position and topics', () => {
    const c = buildCurriculum(
      sources({
        modules: { './modules/a/m1/module.ts': authored('m1', 'a', ['intro']) },
        lessonFiles: ['./modules/a/m1/lessons/intro.mdx'],
      }),
    )
    const m1 = c.modules[0]!
    expect(m1.status).toBe('published')
    expect(m1.topics).toEqual(['t'])
    expect(m1.lessons[0]).toMatchObject({ id: 'm1-intro', moduleId: 'm1', moduleSlug: 'm1', index: 0 })
  })

  it('reports lessons without files and files without lessons', () => {
    const issues = issuesOf(() =>
      buildCurriculum(
        sources({
          modules: { './modules/a/m1/module.ts': authored('m1', 'a', ['intro']) },
          lessonFiles: ['./modules/a/m1/lessons/orphan.mdx'],
        }),
      ),
    )
    expect(issues.some((i) => i.includes('has no file'))).toBe(true)
    expect(issues.some((i) => i.includes('not listed in its module.ts'))).toBe(true)
  })

  it('rejects unknown prerequisites and cycles', () => {
    const issues = issuesOf(() =>
      buildCurriculum(
        sources({ phases: { p: phase('a', 1, [outline('x', 'a', ['y']), outline('y', 'a', ['x']), outline('z', 'a', ['nope'])]) } }),
      ),
    )
    expect(issues.some((i) => i.includes('unknown prerequisite "nope"'))).toBe(true)
    expect(issues.some((i) => i.includes('prerequisite cycle'))).toBe(true)
  })

  it('rejects duplicate ids and non-kebab-case ids', () => {
    const issues = issuesOf(() =>
      buildCurriculum(sources({ phases: { p: phase('a', 1, [outline('dup', 'a'), outline('dup', 'a'), outline('Bad_Id', 'a')]) } })),
    )
    expect(issues.some((i) => i.includes('duplicate module id "dup"'))).toBe(true)
    expect(issues.some((i) => i.includes('kebab-case'))).toBe(true)
  })

  it('rejects an authored module in the wrong folder or missing from the roadmap', () => {
    const issues = issuesOf(() =>
      buildCurriculum(
        sources({
          modules: {
            './modules/wrong/m1/module.ts': authored('m1', 'a', ['intro']),
            './modules/a/ghost/module.ts': authored('ghost', 'a', ['x']),
          },
          lessonFiles: ['./modules/wrong/m1/lessons/intro.mdx', './modules/a/ghost/lessons/x.mdx'],
        }),
      ),
    )
    expect(issues.some((i) => i.includes('module folder must be'))).toBe(true)
    expect(issues.some((i) => i.includes('"ghost" is authored but missing from the roadmap'))).toBe(true)
  })

  it('validates assessment links and answer keys', () => {
    const issues = issuesOf(() =>
      buildCurriculum(
        sources({
          modules: {
            './modules/a/m1/module.ts': authored('m1', 'a', ['intro'], {
              assessmentIds: ['exam', 'missing'],
              masteryAssessmentId: 'other',
            }),
          },
          lessonFiles: ['./modules/a/m1/lessons/intro.mdx'],
          assessments: {
            './modules/a/m1/assessments.ts': [
              {
                id: 'exam',
                moduleId: 'm1',
                kind: 'module-exam',
                title: 't',
                description: 'd',
                version: 1,
                questions: [
                  {
                    id: 'q',
                    type: 'single',
                    prompt: 'p',
                    competency: 'conceptual',
                    explanation: 'e',
                    options: [
                      { id: 'a', label: 'A' },
                      { id: 'b', label: 'B' },
                    ],
                    correct: 'zzz',
                  },
                ],
              },
            ],
          },
        }),
      ),
    )
    expect(issues.some((i) => i.includes('unknown assessment "missing"'))).toBe(true)
    expect(issues.some((i) => i.includes('masteryAssessmentId "other"'))).toBe(true)
    expect(issues.some((i) => i.includes('correct option "zzz" does not exist'))).toBe(true)
  })
})
