import { PageHeader } from '@/components/shared/page-header'
import { ContentStatusBadge } from '@/components/shared/badges'
import { registry } from '@/content/registry'

export default function ProjectsPage() {
  const written = registry.projects.filter((p) => p.status === 'published').length
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Projects"
        description={`Twelve end-to-end projects that combine skills across phases. ${written} of ${registry.projects.length} have full briefs; the rest are outlines and will be written as their phases are reached.`}
      />
      <ol className="grid gap-3 sm:grid-cols-2">
        {registry.projects.map((p) => (
          <li key={p.id} className="rounded-xl border border-dashed p-4" data-status={p.status}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-medium">
                <span className="text-muted-foreground tabular-nums">{p.order}. </span>
                {p.title}
              </h2>
              <ContentStatusBadge status={p.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.problem}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.phaseIds.map((id) => (
                <span key={id} className="rounded-md bg-muted px-2 py-0.5 text-xs">
                  Phase {registry.getPhase(id)?.order}
                </span>
              ))}
              {p.skills.map((s) => (
                <span key={s} className="rounded-md border px-2 py-0.5 text-xs">
                  {s}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
