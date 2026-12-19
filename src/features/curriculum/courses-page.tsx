import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { ModuleCard } from '@/components/shared/module-card'
import { PageHeader } from '@/components/shared/page-header'
import { Input } from '@/components/ui/input'
import { registry } from '@/content/registry'
import { useOverview } from '@/hooks/use-overview'
import { prerequisitesMet } from '@/services/progress/mastery'
import { SearchX } from 'lucide-react'

const selectClass = 'h-8 rounded-md border bg-background px-2 text-sm'

export default function CoursesPage() {
  const overview = useOverview()
  const [params, setParams] = useSearchParams()
  const phase = params.get('phase') ?? ''
  const difficulty = params.get('difficulty') ?? ''
  const availability = params.get('availability') ?? ''
  const q = params.get('q') ?? ''
  const statusOf = (id: string) => overview.byModule.get(id)?.status ?? 'unavailable'

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const modules = useMemo(
    () =>
      registry.modules.filter((m) => {
        if (phase && m.phaseId !== phase) return false
        if (difficulty && m.difficulty !== difficulty) return false
        if (availability === 'written' && m.status === 'outline') return false
        if (availability === 'outline' && m.status !== 'outline') return false
        if (q) {
          const hay = `${m.title} ${m.description} ${m.topics.join(' ')} ${m.tags.join(' ')}`.toLowerCase()
          if (!hay.includes(q.toLowerCase())) return false
        }
        return true
      }),
    [phase, difficulty, availability, q],
  )

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="All courses"
        description="Every module in the curriculum. Outline modules show what is planned; they have no lessons yet."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        <Input
          className="h-8 w-56"
          placeholder="Filter by title or topic"
          aria-label="Filter courses"
          value={q}
          onChange={(e) => set('q', e.target.value)}
        />
        <select className={selectClass} aria-label="Phase" value={phase} onChange={(e) => set('phase', e.target.value)}>
          <option value="">All phases</option>
          {registry.phases.map((p) => (
            <option key={p.id} value={p.id}>
              {p.order}. {p.title}
            </option>
          ))}
        </select>
        <select className={selectClass} aria-label="Difficulty" value={difficulty} onChange={(e) => set('difficulty', e.target.value)}>
          <option value="">Any difficulty</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select
          className={selectClass}
          aria-label="Availability"
          value={availability}
          onChange={(e) => set('availability', e.target.value)}
        >
          <option value="">Written and outlines</option>
          <option value="written">Written only</option>
          <option value="outline">Outlines only</option>
        </select>
      </div>
      {modules.length === 0 ? (
        <EmptyState icon={SearchX} title="No modules match" description="Try clearing a filter." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <ModuleCard key={m.id} module={m} progress={overview.byModule.get(m.id)} ready={prerequisitesMet(m, statusOf)} />
          ))}
        </div>
      )}
    </div>
  )
}
