import MiniSearch from 'minisearch'
import type { Curriculum } from '@/content/build-curriculum'

export type SearchDocType = 'module' | 'lesson' | 'glossary' | 'interview'

export interface SearchDoc {
  id: string
  type: SearchDocType
  title: string
  /** Short metadata text: descriptions, topics, key concepts. */
  text: string
  /** Full lesson text, filled in lazily. */
  body: string
  href: string
  context: string
}

/** MDX source -> searchable plain text. Keeps code (people search for APIs) but drops JSX and imports. */
export function mdxToText(source: string): string {
  return source
    .replace(/^(import|export) .*$/gm, '')
    .replace(/<\/?[A-Z][^>]*>/g, ' ')
    .replace(/```\w*/g, ' ')
    .replace(/\$\$?[^$]*\$\$?/g, ' ')
    .replace(/[#*_>`|[\]()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function metadataDocs(c: Curriculum): SearchDoc[] {
  const docs: SearchDoc[] = []
  for (const m of c.modules) {
    docs.push({
      id: `module:${m.id}`,
      type: 'module',
      title: m.title,
      text: [m.description, ...m.topics, ...m.tags, ...m.learningObjectives].join(' '),
      body: '',
      href: `/courses/${m.slug}`,
      context: m.status === 'outline' ? 'Module · outline' : 'Module',
    })
    for (const l of m.lessons) {
      docs.push({
        id: `lesson:${l.id}`,
        type: 'lesson',
        title: l.title,
        text: [l.summary, ...l.keyConcepts, ...l.objectives].join(' '),
        body: '',
        href: `/learn/${m.slug}/${l.slug}`,
        context: `Lesson · ${m.title}`,
      })
    }
  }
  for (const g of c.glossary) {
    docs.push({
      id: `glossary:${g.id}`,
      type: 'glossary',
      title: g.term,
      text: [g.definition, ...g.aliases].join(' '),
      body: '',
      href: `/glossary#${g.id}`,
      context: 'Glossary',
    })
  }
  for (const q of c.interviews) {
    docs.push({
      id: `interview:${q.id}`,
      type: 'interview',
      title: q.question,
      text: q.category,
      body: '',
      href: `/interview?module=${q.moduleId}`,
      context: 'Interview question',
    })
  }
  return docs
}

export function createSearchIndex(docs: SearchDoc[]) {
  const index = new MiniSearch<SearchDoc>({
    fields: ['title', 'text', 'body'],
    storeFields: ['type', 'title', 'text', 'body', 'href', 'context'],
    searchOptions: { boost: { title: 4, text: 2 }, prefix: true, fuzzy: 0.15, combineWith: 'AND' },
  })
  index.addAll(docs)
  return index
}

/** A ~180-char window around the first matched term. */
export function snippet(text: string, terms: string[], width = 180): string {
  const lower = text.toLowerCase()
  const hit = terms
    .map((t) => lower.indexOf(t.toLowerCase()))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b)[0]
  if (hit === undefined) return text.slice(0, width) + (text.length > width ? '…' : '')
  const start = Math.max(0, hit - width / 3)
  return (start > 0 ? '…' : '') + text.slice(start, start + width).trim() + (start + width < text.length ? '…' : '')
}
