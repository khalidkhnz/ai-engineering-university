import { BookOpenCheck, ClipboardCheck, Flame, FlaskConical, Timer, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { MasteryBadge } from '@/components/shared/badges'
import { CompetencyBars } from '@/components/shared/competency-bars'
import { PageHeader } from '@/components/shared/page-header'
import { ProgressBar } from '@/components/shared/progress-bar'
import { RecommendationList } from '@/components/shared/recommendation-list'
import { Section } from '@/components/shared/section'
import { StatCard } from '@/components/shared/stat-card'
import { Button } from '@/components/ui/button'
import { registry } from '@/content/registry'
import { COMPETENCY_LABELS } from '@/constants/competencies'
import { useOverview, useRecommendations } from '@/hooks/use-overview'
import { formatDuration } from '@/lib/dates'
import { WEAK_COMPETENCY_THRESHOLD } from '@/services/progress/overview'

export default function DashboardPage() {
  const o = useOverview()
  const recommendations = useRecommendations(5)
  const currentPhase = o.currentModule ? registry.getPhase(o.currentModule.phaseId) : undefined
  const currentProgress = o.currentModule ? o.byModule.get(o.currentModule.id) : undefined
  const authoredModules = registry.modules.filter((m) => m.status !== 'outline')
  const weak = o.competencies.filter((c) => c.ratio < WEAK_COMPETENCY_THRESHOLD)
  const failing = registry.modules.filter((m) => {
    const p = o.byModule.get(m.id)
    const exam = m.masteryAssessmentId ? registry.getAssessment(m.masteryAssessmentId) : undefined
    return p?.bestScore !== undefined && exam && p.bestScore < exam.passingScore
  })
  const continueHref = o.continueLesson
    ? `/learn/${o.continueLesson.moduleSlug}/${o.continueLesson.slug}`
    : recommendations.find((r) => r.kind === 'start')?.href

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <PageHeader
        title="Dashboard"
        description="Everything here is computed from your saved activity. Nothing is pre-filled."
        actions={
          continueHref && (
            <Button asChild data-testid="continue-learning">
              <Link to={continueHref}>{o.continueLesson ? 'Continue learning' : 'Start learning'}</Link>
            </Button>
          )
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 lg:col-span-2">
          <div className="text-sm text-muted-foreground">Overall lesson completion</div>
          <div className="mt-1 text-3xl font-semibold tabular-nums">
            {o.completedLessons}
            <span className="text-lg text-muted-foreground"> / {o.totalLessons} lessons</span>
          </div>
          <ProgressBar
            className="mt-3"
            value={o.totalLessons ? o.completedLessons / o.totalLessons : 0}
            label="Overall lesson completion"
            showValue
          />
          <p className="mt-3 text-xs text-muted-foreground">
            {authoredModules.length} of {registry.modules.length} modules have written lessons; the rest are roadmap outlines.
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="text-sm text-muted-foreground">Current focus</div>
          {o.currentModule ? (
            <>
              <div className="mt-1 text-xs text-muted-foreground">
                Phase {currentPhase?.order}: {currentPhase?.title}
              </div>
              <Link to={`/courses/${o.currentModule.slug}`} className="mt-1 block font-medium hover:underline">
                {o.currentModule.title}
              </Link>
              {currentProgress && (
                <>
                  <MasteryBadge status={currentProgress.status} className="mt-2" />
                  <ProgressBar className="mt-3" value={currentProgress.ratio} label="Current module completion" showValue />
                </>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">You have not opened a lesson yet.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard icon={Flame} label="Streak" value={`${o.streak}d`} hint="Days with study activity" />
        <StatCard icon={Timer} label="Study time" value={formatDuration(o.studySeconds)} hint="Active time on lessons" />
        <StatCard icon={BookOpenCheck} label="Lessons done" value={o.completedLessons} />
        <StatCard icon={FlaskConical} label="Exercises done" value={o.exercisesDone} />
        <StatCard
          icon={ClipboardCheck}
          label="Avg. score"
          value={o.averageScore === undefined ? '—' : `${Math.round(o.averageScore * 100)}%`}
          hint={`${o.attemptsTaken} attempts`}
        />
        <StatCard icon={Trophy} label="Mastered" value={o.statusCounts.mastered} hint={`${o.statusCounts.assessed} assessed`} />
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Recommended next" description="Rule-based: each item says why it was suggested.">
          <RecommendationList items={recommendations} />
        </Section>
        <Section title="Core competencies" description="From your latest fully graded attempt of each assessment.">
          <CompetencyBars scores={o.competencies} />
        </Section>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Progress by phase">
          <ul className="space-y-3">
            {o.phases.map((p) => (
              <li key={p.phaseId}>
                <div className="mb-1 flex justify-between gap-4 text-sm">
                  <span className="truncate">
                    <span className="text-muted-foreground tabular-nums">{p.order}.</span> {p.title}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {p.totalLessons ? `${p.completedLessons}/${p.totalLessons} lessons` : 'Not written yet'}
                  </span>
                </div>
                <ProgressBar value={p.ratio} label={`${p.title} completion`} tone={p.totalLessons ? 'brand' : 'muted'} />
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Weak areas">
          {weak.length === 0 && failing.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              None detected yet. Weak areas come from graded assessments, so they only show up after you take some.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {weak.map((w) => (
                <li key={w.competency} className="rounded-lg border p-3">
                  {COMPETENCY_LABELS[w.competency]}: {Math.round(w.ratio * 100)}% on graded questions
                </li>
              ))}
              {failing.map((m) => (
                <li key={m.id} className="rounded-lg border p-3">
                  <Link to={`/courses/${m.slug}`} className="hover:underline">
                    {m.title}
                  </Link>
                  : exam below pass mark
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}
