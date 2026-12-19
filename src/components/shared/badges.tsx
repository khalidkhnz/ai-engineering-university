import { Badge } from '@/components/ui/badge'
import type { ModuleStatus } from '@/content/build-curriculum'
import type { Difficulty } from '@/content/schema'
import { MASTERY_DESCRIPTIONS, type MasteryStatus } from '@/services/progress/mastery'
import { cn } from 'cn'

const masteryLabels: Record<MasteryStatus, string> = {
  unavailable: 'Not written yet',
  'not-started': 'Not started',
  learning: 'Learning',
  practiced: 'Practiced',
  assessed: 'Assessed',
  mastered: 'Mastered',
}

const masteryStyles: Record<MasteryStatus, string> = {
  unavailable: 'border-dashed text-muted-foreground',
  'not-started': 'text-muted-foreground',
  learning: 'border-brand/40 text-brand',
  practiced: 'border-warning/50 text-warning',
  assessed: 'border-success/50 text-success',
  mastered: 'border-success bg-success/10 text-success',
}

export function MasteryBadge({ status, className }: { status: MasteryStatus; className?: string }) {
  return (
    <Badge variant="outline" title={MASTERY_DESCRIPTIONS[status]} className={cn(masteryStyles[status], className)}>
      {masteryLabels[status]}
    </Badge>
  )
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <Badge variant="secondary" className="capitalize">
      {difficulty}
    </Badge>
  )
}

export function ContentStatusBadge({ status }: { status: ModuleStatus | 'draft' | 'published' }) {
  if (status === 'published') return null
  return (
    <Badge variant="outline" className="border-dashed text-muted-foreground">
      {status === 'outline' ? 'Outline' : 'Draft'}
    </Badge>
  )
}
