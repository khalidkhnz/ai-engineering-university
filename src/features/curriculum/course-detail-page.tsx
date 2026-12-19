import { CheckCircle2, Circle, CircleDot, ClipboardCheck, Clock, FlaskConical, MessagesSquare, Bug } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ContentStatusBadge, DifficultyBadge, MasteryBadge } from '@/components/shared/badges'
import { NotFound } from '@/components/shared/not-found'
import { PageHeader } from '@/components/shared/page-header'
import { ProgressBar } from '@/components/shared/progress-bar'
import { Section } from '@/components/shared/section'
import { Button } from '@/components/ui/button'
import { registry } from '@/content/registry'
import { useOverview } from '@/hooks/use-overview'
import { MASTERY_DESCRIPTIONS, prerequisitesMet } from '@/services/progress/mastery'
import { useLearningStore } from '@/stores/learning-store'

export default function CourseDetailPage() {
  const { moduleSlug = '' } = useParams()
  const module = registry.getModuleBySlug(moduleSlug)
  const overview = useOverview()
  const lessons = useLearningStore((s) => s.lessons)
  const exercises = useLearningStore((s) => s.exercises)
  if (!module) return <NotFound what="course" />

  const phase = registry.getPhase(module.phaseId)
  const progress = overview.byModule.get(module.id)
  const statusOf = (id: string) => overview.byModule.get(id)?.status ?? 'unavailable'
  const ready = prerequisitesMet(module, statusOf)
  const firstOpen = module.lessons.find((l) => lessons[l.id]?.status !== 'completed') ?? module.lessons[0]
  const interviews = registry.interviews.filter((q) => q.moduleId === module.id)
  const debugging = registry.debugging.filter((d) => d.moduleId === module.id)
  const outline = module.status === 'outline'

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow={phase && `Phase ${phase.order} · ${phase.title}`}
        title={module.title}
        description={module.description}
        actions={
          firstOpen && (
            <Button asChild data-testid="start-course">
              <Link to={`/learn/${module.slug}/${firstOpen.slug}`}>
                {progress && progress.completedLessons > 0 ? 'Continue' : 'Start module'}
              </Link>
            </Button>
          )
        }
      />

      <div className="mb-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <MasteryBadge status={progress?.status ?? 'unavailable'} />
        <DifficultyBadge difficulty={module.difficulty} />
        <ContentStatusBadge status={module.status} />
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" /> ~{module.estimatedHours} hours
        </span>
        {!outline && <span>Version {module.version}</span>}
      </div>

      {outline ? (
        <div className="space-y-8">
          <div className="rounded-xl border border-dashed p-5">
            <h2 className="font-medium">This module is planned but not written yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              It is on the roadmap so the whole journey is visible. Its lessons, exercises and exam will be added module by module, and
              progress cannot be recorded until then.
            </p>
          </div>
          <Section title="Planned topics">
            <ul className="grid gap-2 sm:grid-cols-2">
              {module.topics.map((t) => (
                <li key={t} className="rounded-lg border px-3 py-2 text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </Section>
          <Prerequisites moduleId={module.id} ready={ready} />
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_18rem]">
          <div className="space-y-10">
            {progress && (
              <div className="rounded-xl border bg-card p-5">
                <div className="flex justify-between text-sm">
                  <span>
                    {progress.completedLessons}/{progress.totalLessons} lessons · {progress.exercisesDone}/{progress.totalExercises}{' '}
                    exercises
                  </span>
                  {progress.bestScore !== undefined && <span>Best exam score {Math.round(progress.bestScore * 100)}%</span>}
                </div>
                <ProgressBar className="mt-3" value={progress.ratio} label="Lesson completion" showValue />
                <p className="mt-3 text-xs text-muted-foreground">{MASTERY_DESCRIPTIONS[progress.status]}</p>
              </div>
            )}
            <Section title="Learning objectives">
              <ul className="list-disc space-y-1.5 pl-5 text-sm">
                {module.learningObjectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </Section>
            <Section title="Lessons">
              <ol className="divide-y rounded-xl border">
                {module.lessons.map((l, i) => {
                  const status = lessons[l.id]?.status
                  const Icon = status === 'completed' ? CheckCircle2 : status === 'in-progress' ? CircleDot : Circle
                  return (
                    <li key={l.id}>
                      <Link to={`/learn/${module.slug}/${l.slug}`} className="flex gap-3 p-4 hover:bg-accent/40">
                        <Icon
                          className={`mt-0.5 size-4 shrink-0 ${status === 'completed' ? 'text-success' : 'text-muted-foreground'}`}
                          aria-label={status ?? 'not started'}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium">
                            {i + 1}. {l.title}
                          </div>
                          <div className="text-sm text-muted-foreground">{l.summary}</div>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">{l.estimatedMinutes} min</span>
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </Section>
            {module.exercises.length > 0 && (
              <Section title="Practical exercises" description="Practical evidence is required for “practiced” and “mastered”.">
                <ul className="space-y-2">
                  {module.exercises.map((e) => {
                    const lesson = registry.getLesson(e.lessonId)
                    return (
                      <li key={e.id} className="flex items-start gap-3 rounded-xl border p-4 text-sm">
                        <FlaskConical className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">{e.title}</div>
                          <div className="text-muted-foreground">{e.summary}</div>
                          {lesson && (
                            <Link className="text-xs text-brand hover:underline" to={`/learn/${module.slug}/${lesson.slug}`}>
                              In lesson: {lesson.title}
                            </Link>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {exercises[e.id]?.status === 'done' ? 'Done' : exercises[e.id] ? 'In progress' : 'Not started'}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </Section>
            )}
          </div>
          <aside className="space-y-8">
            <Prerequisites moduleId={module.id} ready={ready} />
            {module.assessmentIds.length > 0 && (
              <Section title="Assessments">
                <ul className="space-y-2 text-sm">
                  {module.assessmentIds.map((id) => {
                    const a = registry.getAssessment(id)
                    return (
                      a && (
                        <li key={id}>
                          <Link to={`/assessments/${id}`} className="flex items-center gap-2 hover:underline">
                            <ClipboardCheck className="size-3.5 text-muted-foreground" />
                            {a.title}
                            {id === module.masteryAssessmentId && <span className="text-xs text-muted-foreground">(mastery exam)</span>}
                          </Link>
                        </li>
                      )
                    )
                  })}
                </ul>
              </Section>
            )}
            {(interviews.length > 0 || debugging.length > 0) && (
              <Section title="Practice">
                <ul className="space-y-2 text-sm">
                  {interviews.length > 0 && (
                    <li>
                      <Link to={`/interview?module=${module.id}`} className="flex items-center gap-2 hover:underline">
                        <MessagesSquare className="size-3.5 text-muted-foreground" /> {interviews.length} interview questions
                      </Link>
                    </li>
                  )}
                  {debugging.length > 0 && (
                    <li>
                      <Link to={`/debugging?module=${module.id}`} className="flex items-center gap-2 hover:underline">
                        <Bug className="size-3.5 text-muted-foreground" /> {debugging.length} debugging challenges
                      </Link>
                    </li>
                  )}
                </ul>
              </Section>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}

function Prerequisites({ moduleId, ready }: { moduleId: string; ready: boolean }) {
  const module = registry.getModule(moduleId)!
  const overview = useOverview()
  if (module.prerequisites.length === 0) return null
  return (
    <Section title="Prerequisites" description={ready ? 'All practiced.' : 'Recommended before starting. Not enforced.'}>
      <ul className="space-y-2 text-sm">
        {module.prerequisites.map((id) => {
          const m = registry.getModule(id)
          return (
            m && (
              <li key={id} className="flex items-center justify-between gap-2">
                <Link to={`/courses/${m.slug}`} className="hover:underline">
                  {m.title}
                </Link>
                <MasteryBadge status={overview.byModule.get(id)?.status ?? 'unavailable'} />
              </li>
            )
          )
        })}
      </ul>
    </Section>
  )
}
