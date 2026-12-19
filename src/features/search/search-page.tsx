import { SearchX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Input } from '@/components/ui/input'
import { registry } from '@/content/registry'
import { createSearchIndex, mdxToText, metadataDocs, snippet, type SearchDoc } from '@/services/search/search-index'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const [docs, setDocs] = useState<SearchDoc[]>(() => metadataDocs(registry))
  const [fullText, setFullText] = useState(false)

  // Lesson bodies are fetched only when someone searches, then indexed in place.
  useEffect(() => {
    let cancelled = false
    void Promise.all(registry.lessons.map(async (l) => [l.id, mdxToText(await registry.loadLessonSource(l))] as const)).then((bodies) => {
      if (cancelled) return
      const byId = new Map(bodies)
      setDocs((prev) => prev.map((d) => (d.type === 'lesson' ? { ...d, body: byId.get(d.id.slice('lesson:'.length)) ?? '' } : d)))
      setFullText(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const index = useMemo(() => createSearchIndex(docs), [docs])
  const results = useMemo(() => (query.trim() ? index.search(query.trim()).slice(0, 40) : []), [index, query])

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Search"
        description={fullText ? 'Searching module metadata, lesson text, glossary and interview questions.' : 'Indexing lesson text…'}
      />
      <Input
        type="search"
        autoFocus
        className="mb-6"
        aria-label="Search query"
        placeholder="e.g. causal mask, KV cache, softmax"
        value={query}
        onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
      />
      {query && results.length === 0 && <EmptyState icon={SearchX} title="No results" description={`Nothing matched “${query}”.`} />}
      <ul className="space-y-2" data-testid="search-results">
        {results.map((r) => {
          const doc = r as unknown as SearchDoc & { terms: string[] }
          return (
            <li key={r.id}>
              <Link to={doc.href} className="block rounded-xl border p-4 hover:bg-accent/40">
                <div className="text-xs text-muted-foreground">{doc.context}</div>
                <div className="font-medium">{doc.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{snippet(doc.body || doc.text, r.terms)}</p>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
