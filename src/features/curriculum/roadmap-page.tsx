import { lazy, Suspense, useState } from 'react'
import { ModuleCard } from '@/components/shared/module-card'
import { PageHeader } from '@/components/shared/page-header'
import { ProgressBar } from '@/components/shared/progress-bar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { registry } from '@/content/registry'
import { useOverview } from '@/hooks/use-overview'
import { prerequisitesMet } from '@/services/progress/mastery'
import { dependencyChartFor } from './dependency-chart-for'
import { MasteryLegend } from './mastery-legend'

const Mermaid = lazy(() => import('@/components/mdx/mermaid').then((m) => ({ default: m.Mermaid })))

export default function RoadmapPage() {
  const overview = useOverview()
  const [graphPhase, setGraphPhase] = useState(registry.phases[0]?.id ?? '')
  const statusOf = (id: string) => overview.byModule.get(id)?.status ?? 'unavailable'
  const totalHours = registry.modules.reduce((h, m) => h + m.estimatedHours, 0)

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Learning roadmap"
        description={`${registry.phases.length} phases, ${registry.modules.length} modules, about ${totalHours} hours. Prerequisites are advisory: a lock means a prerequisite is not yet practiced, but you can still open the module.`}
      />
      <MasteryLegend />
      <Tabs defaultValue="phases" className="mt-6">
        <TabsList>
          <TabsTrigger value="phases">Phases</TabsTrigger>
          <TabsTrigger value="graph">Dependency graph</TabsTrigger>
        </TabsList>
        <TabsContent value="phases" className="mt-6 space-y-12">
          {overview.phases.map((p) => {
            const phase = registry.getPhase(p.phaseId)!
            const modules = registry.modulesInPhase(p.phaseId)
            return (
              <section key={p.phaseId} aria-labelledby={`phase-${p.phaseId}`} className="grid gap-6 lg:grid-cols-[18rem_1fr]">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">Phase {phase.order}</div>
                  <h2 id={`phase-${p.phaseId}`} className="text-lg font-semibold tracking-tight">
                    {phase.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">{phase.summary}</p>
                  <p className="text-sm">
                    <span className="font-medium">Outcome: </span>
                    {phase.outcome}
                  </p>
                  <ProgressBar value={p.ratio} label={`${phase.title} completion`} showValue tone={p.totalLessons ? 'brand' : 'muted'} />
                  <div className="text-xs text-muted-foreground">
                    {p.authoredModules}/{p.totalModules} modules written · {modules.reduce((h, m) => h + m.estimatedHours, 0)}h
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {modules.map((m) => (
                    <ModuleCard
                      key={m.id}
                      module={m}
                      progress={overview.byModule.get(m.id)}
                      ready={prerequisitesMet(m, statusOf)}
                      compact
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </TabsContent>
        <TabsContent value="graph" className="mt-6 space-y-4">
          <label className="flex items-center gap-2 text-sm">
            Phase
            <select
              className="h-8 rounded-md border bg-background px-2 text-sm"
              value={graphPhase}
              onChange={(e) => setGraphPhase(e.target.value)}
            >
              {registry.phases.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.order}. {p.title}
                </option>
              ))}
            </select>
          </label>
          <Suspense fallback={<div className="h-60 animate-pulse rounded-xl bg-muted" />}>
            <Mermaid
              chart={dependencyChartFor(graphPhase, statusOf)}
              caption="Solid arrows: prerequisites within the phase. Dashed: from earlier phases. Dashed boxes: not written yet."
            />
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  )
}
