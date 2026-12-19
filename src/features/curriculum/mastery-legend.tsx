import { MasteryBadge } from '@/components/shared/badges'
import { MASTERY_DESCRIPTIONS, MASTERY_ORDER } from '@/services/progress/mastery'

export function MasteryLegend() {
  return (
    <details className="rounded-xl border p-4 text-sm">
      <summary className="cursor-pointer font-medium">How mastery status is decided</summary>
      <ul className="mt-3 space-y-2">
        {MASTERY_ORDER.map((s) => (
          <li key={s} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
            <MasteryBadge status={s} className="w-fit shrink-0" />
            <span className="text-muted-foreground">{MASTERY_DESCRIPTIONS[s]}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
