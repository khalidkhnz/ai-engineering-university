import { Link } from 'react-router'
import { MasteryBadge } from '@/components/shared/badges'
import { CompetencyBars } from '@/components/shared/competency-bars'
import { PageHeader } from '@/components/shared/page-header'
import { ProgressBar } from '@/components/shared/progress-bar'
import { RecommendationList } from '@/components/shared/recommendation-list'
import { Section } from '@/components/shared/section'
import { registry } from '@/content/registry'
import { useOverview, useRecommendations } from '@/hooks/use-overview'
import { formatDuration } from '@/lib/dates'
import { scoreRatio } from '@/services/assessments/scoring'
import { MASTERY_ORDER } from '@/services/progress/mastery'
import { useLearningStore } from '@/stores/learning-store'
import { ActivityHeatmap } from './activity-heatmap'

export default function StatsPage() {
  const o = useOverview()
  const attempts = useLearningStore((s) => s.attempts)
  const studyDays = useLearningStore((s) => s.studyDays)
  const revision = useRecommendations(8).filter((r) => r.kind === 'revise' || r.kind === 'reread' || r.kind === 'grade')
  const activeDays = Object.values(studyDays).filter((d) => d.seconds > 0).length

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <PageHeader title="Learning statistics" description="Derived from your saved progress, attempts and study time." />
      <div className="grid gap-10 lg:grid-cols-2">
        <Section
          title="Study activity"
          description={`${formatDuration(o.studySeconds)} over ${activeDays} active days · ${o.streak}-day streak`}
        >
          <ActivityHeatmap days={studyDays} />
        </Section>
        <Section title="Module mastery" description="Status counts across all modules.">
          <ul className="space-y-2">
            {MASTERY_ORDER.map((s) => (
              <li key={s} className="flex items-center justify-between text-sm">
                <MasteryBadge status={s} />
                <span className="tabular-nums">{o.statusCounts[s]}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Completion by phase">
          <ul className="space-y-3">
            {o.phases.map((p) => (
              <li key={p.phaseId}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>
                    {p.order}. {p.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {p.totalLessons ? `${p.completedLessons}/${p.totalLessons}` : 'not written'}
                  </span>
                </div>
                <ProgressBar value={p.ratio} label={`${p.title} completion`} tone={p.totalLessons ? 'brand' : 'muted'} />
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Competencies" description="Weakest first in recommendations; shown strongest first here.">
          <CompetencyBars scores={o.competencies} />
        </Section>
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Assessment history">
          {attempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No attempts yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="p-3 font-medium">Assessment</th>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 text-right font-medium">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[...attempts].reverse().map((a) => (
                    <tr key={a.id}>
                      <td className="p-3">
                        <Link to={`/assessments/${a.assessmentId}?attempt=${a.id}`} className="hover:underline">
                          {registry.getAssessment(a.assessmentId)?.title ?? a.assessmentId}
                        </Link>
                      </td>
                      <td className="p-3 text-muted-foreground">{new Date(a.submittedAt).toLocaleDateString()}</td>
                      <td className="p-3 text-right tabular-nums">
                        {Math.round(scoreRatio(a.total) * 100)}%{a.pendingSelfGrade && '*'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
        <Section title="Knowledge gaps and revision" description="Failed exams, weak competencies, ungraded answers and revised lessons.">
          {revision.length === 0 ? (
            <p className="text-sm text-muted-foreground">No gaps detected yet. Gaps come from graded attempts.</p>
          ) : (
            <RecommendationList items={revision} />
          )}
        </Section>
      </div>
    </div>
  )
}
