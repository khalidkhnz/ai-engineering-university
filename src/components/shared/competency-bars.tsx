import { COMPETENCY_LABELS } from '@/constants/competencies'
import type { CompetencyScore } from '@/services/progress/overview'
import { WEAK_COMPETENCY_THRESHOLD } from '@/services/progress/overview'
import { ProgressBar } from './progress-bar'

export function CompetencyBars({ scores }: { scores: CompetencyScore[] }) {
  if (scores.length === 0) {
    return <p className="text-sm text-muted-foreground">No graded assessments yet. Scores appear after your first fully graded attempt.</p>
  }
  return (
    <ul className="space-y-3">
      {[...scores]
        .sort((a, b) => b.ratio - a.ratio)
        .map((s) => (
          <li key={s.competency}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{COMPETENCY_LABELS[s.competency]}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {s.earned.toFixed(1).replace(/\.0$/, '')}/{s.max} pts
              </span>
            </div>
            <ProgressBar
              value={s.ratio}
              label={COMPETENCY_LABELS[s.competency]}
              showValue
              tone={s.ratio < WEAK_COMPETENCY_THRESHOLD ? 'warning' : 'success'}
            />
          </li>
        ))}
    </ul>
  )
}
