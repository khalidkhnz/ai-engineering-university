import { ContentStatusBadge } from '@/components/shared/badges'
import { PageHeader } from '@/components/shared/page-header'
import { registry } from '@/content/registry'

export default function SystemDesignPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="System design"
        description="Twelve AI system design case studies. Each full design will cover requirements, diagrams, data flow, APIs, schemas, security, failure recovery, scaling, cost and latency. All are outlines for now; they depend on Phases 4–12."
      />
      <ol className="grid gap-3 sm:grid-cols-2">
        {registry.systemDesigns.map((d) => (
          <li key={d.id} className="rounded-xl border border-dashed p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-medium">
                <span className="text-muted-foreground tabular-nums">{d.order}. </span>
                {d.title}
              </h2>
              <ContentStatusBadge status={d.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{d.prompt}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {d.focus.map((f) => (
                <span key={f} className="rounded-md border px-2 py-0.5 text-xs">
                  {f}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
