import { describe, expect, it } from 'vitest'
import { registry } from '@/content/registry'

// Imports the real curriculum: any invalid content makes this suite fail.
describe('real curriculum content', () => {
  it('loads and validates every phase, module and assessment', () => {
    expect(registry.phases).toHaveLength(14)
    expect(registry.modules.length).toBeGreaterThan(50)
  })

  it('has every authored lesson resolvable by slug and loadable', async () => {
    for (const lesson of registry.lessons) {
      expect(registry.getLessonBySlug(lesson.moduleSlug, lesson.slug)).toBe(lesson)
      expect(typeof (await registry.loadLesson(lesson))).toBe('function')
    }
  })

  it('references only existing exercises and knowledge checks from lesson MDX', async () => {
    for (const lesson of registry.lessons) {
      const source = await registry.loadLessonSource(lesson)
      for (const [, id] of source.matchAll(/<Exercise id="([^"]+)"/g))
        expect(registry.getExercise(id!), `${lesson.id} → exercise ${id}`).toBeDefined()
      for (const [, id] of source.matchAll(/<KnowledgeCheck id="([^"]+)"/g))
        expect(registry.getAssessment(id!), `${lesson.id} → check ${id}`).toBeDefined()
    }
  })

  it('links only to routes and courses that exist', async () => {
    const valid = /^\/(courses\/[a-z0-9-]+|learn\/[a-z0-9-]+\/[a-z0-9-]+|labs|assessments(\/[a-z0-9-]+)?|interview|debugging|glossary)$/
    for (const lesson of registry.lessons) {
      const source = await registry.loadLessonSource(lesson)
      for (const [, href] of source.matchAll(/\]\((\/[^)\s]*)\)/g)) {
        expect(href, `${lesson.id} internal link`).toMatch(valid)
        const course = href!.match(/^\/courses\/(.+)$/)?.[1]
        if (course) expect(registry.getModuleBySlug(course)).toBeDefined()
      }
    }
  })

  it('walks lessons across modules in roadmap order', () => {
    const [first, second] = registry.lessons
    if (!first || !second) return
    expect(registry.adjacentLessons(first.id)).toEqual({ previous: undefined, next: second })
    expect(registry.adjacentLessons(second.id).previous).toBe(first)
  })
})
