import { Bug } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { DifficultyBadge } from '@/components/shared/badges'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { PracticeCard } from '@/components/shared/practice-card'
import { RichText } from '@/components/shared/rich-text'
import { registry } from '@/content/registry'

export default function DebuggingPage() {
  const [params] = useSearchParams()
  const moduleFilter = params.get('module')
  const challenges = registry.debugging.filter((d) => !moduleFilter || d.moduleId === moduleFilter)
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Debugging challenges"
        description="Realistic broken AI systems. Write the root cause and your fix before the explanation is shown."
      />
      {challenges.length === 0 ? (
        <EmptyState icon={Bug} title="No challenges yet" description="Debugging challenges are added with each written module." />
      ) : (
        <div className="space-y-6">
          {challenges.map((d) => (
            <PracticeCard
              key={d.id}
              itemId={d.id}
              kind="debugging"
              primaryLabel="Root cause: what exactly is wrong, and why does it produce these symptoms?"
              secondaryLabel="Your fix"
              header={
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={d.difficulty} />
                    <span className="text-xs text-muted-foreground">{registry.getModule(d.moduleId)?.title}</span>
                  </div>
                  <h2 className="font-semibold">{d.title}</h2>
                </div>
              }
              body={
                <div className="space-y-3 text-sm">
                  <RichText text={d.context} />
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Symptoms</div>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {d.symptoms.map((s) => (
                        <li key={s}>
                          <RichText text={s} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  {d.code && (
                    <pre
                      className="overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs leading-relaxed"
                      aria-label={`${d.codeLanguage} code`}
                    >
                      {d.code}
                    </pre>
                  )}
                </div>
              }
              solution={
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Root cause</div>
                    <RichText text={d.rootCause} />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">Fix</div>
                    <RichText text={d.fix} />
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="text-xs font-medium text-muted-foreground">Takeaway</div>
                    <RichText text={d.lesson} />
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
