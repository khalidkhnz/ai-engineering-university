import { ArrowLeft, CheckCircle2, Circle, CircleDot } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressBar } from '@/components/shared/progress-bar'
import type { CurriculumModule } from '@/content/registry'
import { useLearningStore } from '@/stores/learning-store'
import { cn } from 'cn'

export function LessonSidebar({
  module,
  currentLessonId,
  onNavigate,
}: {
  module: CurriculumModule
  currentLessonId: string
  onNavigate?: () => void
}) {
  const lessons = useLearningStore((s) => s.lessons)
  const done = module.lessons.filter((l) => lessons[l.id]?.status === 'completed').length
  return (
    <nav aria-label={`${module.title} lessons`} className="space-y-4">
      <Link
        to={`/courses/${module.slug}`}
        onClick={onNavigate}
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3" /> Course overview
      </Link>
      <div>
        <div className="text-sm font-semibold leading-snug">{module.title}</div>
        <ProgressBar
          className="mt-2"
          value={module.lessons.length ? done / module.lessons.length : 0}
          label="Module lesson completion"
          showValue
        />
      </div>
      <ol className="space-y-0.5">
        {module.lessons.map((l, i) => {
          const status = lessons[l.id]?.status
          const Icon = status === 'completed' ? CheckCircle2 : status === 'in-progress' ? CircleDot : Circle
          const current = l.id === currentLessonId
          return (
            <li key={l.id}>
              <Link
                to={`/learn/${module.slug}/${l.slug}`}
                onClick={onNavigate}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground',
                  current && 'bg-accent font-medium text-foreground',
                )}
              >
                <Icon
                  className={cn('mt-0.5 size-3.5 shrink-0', status === 'completed' && 'text-success')}
                  aria-label={status ?? 'not started'}
                />
                <span>
                  <span className="text-muted-foreground tabular-nums">{i + 1}. </span>
                  {l.title}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
