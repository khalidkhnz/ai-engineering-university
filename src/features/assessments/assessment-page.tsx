import { Link, useParams, useSearchParams } from 'react-router'
import { NotFound } from '@/components/shared/not-found'
import { PageHeader } from '@/components/shared/page-header'
import { Section } from '@/components/shared/section'
import { registry } from '@/content/registry'
import { scoreRatio } from '@/services/assessments/scoring'
import { useLearningStore } from '@/stores/learning-store'
import { AssessmentRunner } from './components/assessment-runner'

export default function AssessmentPage() {
  const { assessmentId = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const assessment = registry.getAssessment(assessmentId)
  const attempts = useLearningStore((s) => s.attempts).filter((a) => a.assessmentId === assessmentId)
  if (!assessment) return <NotFound what="assessment" />
  const module = registry.getModule(assessment.moduleId)
  const attemptId = params.get('attempt') ?? undefined

  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_16rem]">
      <div className="min-w-0">
        <PageHeader
          eyebrow={
            module && (
              <Link to={`/courses/${module.slug}`} className="hover:underline">
                {module.title}
              </Link>
            )
          }
          title={assessment.title}
          description={assessment.description}
        />
        <AssessmentRunner key={attemptId ?? 'new'} assessment={assessment} attemptId={attemptId} />
      </div>
      <aside>
        <Section title="Your attempts">
          {attempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">None yet.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {[...attempts].reverse().map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    className="flex w-full justify-between rounded-md px-2 py-1.5 text-left hover:bg-accent"
                    onClick={() => setParams({ attempt: a.id })}
                  >
                    <span>{new Date(a.submittedAt).toLocaleString()}</span>
                    <span className="tabular-nums">
                      {Math.round(scoreRatio(a.total) * 100)}%{a.pendingSelfGrade && '*'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {attempts.some((a) => a.pendingSelfGrade) && <p className="text-xs text-muted-foreground">* awaiting your self-grade</p>}
        </Section>
      </aside>
    </div>
  )
}
