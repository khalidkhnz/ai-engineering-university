import { ClipboardCheck } from 'lucide-react'
import { registry } from '@/content/registry'
import { AssessmentRunner } from '@/features/assessments/components/assessment-runner'

export function KnowledgeCheck({ id }: { id: string }) {
  const assessment = registry.getAssessment(id)
  if (!assessment) {
    return (
      <p role="alert" className="text-destructive">
        Unknown knowledge check “{id}”.
      </p>
    )
  }
  return (
    <section className="not-prose my-8 rounded-xl border bg-card p-5" aria-label={assessment.title}>
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold">
        <ClipboardCheck className="size-4 text-brand" aria-hidden />
        {assessment.title}
      </div>
      <p className="mb-5 text-sm text-muted-foreground">{assessment.description}</p>
      <AssessmentRunner assessment={assessment} />
    </section>
  )
}
