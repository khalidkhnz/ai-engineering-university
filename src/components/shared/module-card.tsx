import { Clock, Lock } from 'lucide-react'
import { Link } from 'react-router'
import type { CurriculumModule } from '@/content/build-curriculum'
import type { ModuleProgress } from '@/services/progress/mastery'
import { cn } from 'cn'
import { DifficultyBadge, MasteryBadge } from './badges'
import { ProgressBar } from './progress-bar'

interface ModuleCardProps {
  module: CurriculumModule
  progress?: ModuleProgress
  ready: boolean
  compact?: boolean
}

export function ModuleCard({ module, progress, ready, compact = false }: ModuleCardProps) {
  const outline = module.status === 'outline'
  return (
    <Link
      to={`/courses/${module.slug}`}
      className={cn(
        'group flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-accent/40',
        outline && 'border-dashed bg-transparent',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className={cn('font-medium leading-snug', outline && 'text-muted-foreground')}>{module.title}</h3>
        {!ready && !outline && (
          <Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-label="Prerequisites not yet practiced" />
        )}
      </div>
      {!compact && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{module.description}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <MasteryBadge status={progress?.status ?? 'unavailable'} />
        {!compact && <DifficultyBadge difficulty={module.difficulty} />}
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" aria-hidden />
          {module.estimatedHours}h
        </span>
      </div>
      {!outline && progress && (
        <ProgressBar className="mt-3" value={progress.ratio} label={`${module.title} lesson completion`} showValue />
      )}
    </Link>
  )
}
