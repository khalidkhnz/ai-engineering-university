import { FlaskConical } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { registry } from '@/content/registry'
import { ExerciseWorkspace } from './components/exercise-workspace'

export default function LabsPage() {
  const [params, setParams] = useSearchParams()
  const moduleFilter = params.get('module') ?? ''
  const modules = registry.modules.filter((m) => m.exercises.length > 0 && (!moduleFilter || m.id === moduleFilter))
  const withExercises = registry.modules.filter((m) => m.exercises.length > 0)

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Practical labs"
        description="Implementation exercises from every written module. Build them in your own environment; record your code, notes, repository link and an honest self-evaluation here. Nothing is executed in the browser."
      />
      {withExercises.length > 1 && (
        <select
          className="mb-6 h-8 rounded-md border bg-background px-2 text-sm"
          aria-label="Module"
          value={moduleFilter}
          onChange={(e) => setParams(e.target.value ? { module: e.target.value } : {})}
        >
          <option value="">All modules</option>
          {withExercises.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      )}
      {modules.length === 0 ? (
        <EmptyState icon={FlaskConical} title="No exercises yet" description="Exercises appear here as modules are written." />
      ) : (
        modules.map((m) => (
          <section key={m.id} aria-label={m.title} className="mb-10">
            <h2 className="text-lg font-semibold">{m.title}</h2>
            {m.exercises.map((e) => (
              <ExerciseWorkspace key={e.id} exercise={e} moduleId={m.id} />
            ))}
          </section>
        ))
      )}
    </div>
  )
}
