import { ClipboardCheck } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { registry } from '@/content/registry'
import { bestGradedAttempt, scoreRatio } from '@/services/assessments/scoring'
import { useLearningStore } from '@/stores/learning-store'

export default function AssessmentsPage() {
  const attempts = useLearningStore((s) => s.attempts)
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Assessments"
        description="Knowledge checks embedded in lessons and full module exams. Only fully graded attempts count toward mastery."
      />
      {registry.assessments.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No assessments yet" description="Assessments are added with each written module." />
      ) : (
        <ul className="divide-y rounded-xl border">
          {registry.assessments.map((a) => {
            const mine = attempts.filter((t) => t.assessmentId === a.id)
            const best = bestGradedAttempt(attempts, a.id)
            const module = registry.getModule(a.moduleId)
            return (
              <li key={a.id}>
                <Link to={`/assessments/${a.id}`} className="flex items-center gap-4 p-4 hover:bg-accent/40">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {a.title}
                      <Badge variant={a.kind === 'module-exam' ? 'default' : 'secondary'}>
                        {a.kind === 'module-exam' ? 'Module exam' : 'Knowledge check'}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {module?.title} · {a.questions.length} questions · pass {Math.round(a.passingScore * 100)}%
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-xs text-muted-foreground">
                    {best ? (
                      <div className="text-sm font-medium text-foreground">{Math.round(scoreRatio(best.total) * 100)}% best</div>
                    ) : (
                      <div>Not taken</div>
                    )}
                    {mine.length > 0 && <div>{mine.length} attempt(s)</div>}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
