import { cn } from 'cn'

interface ProgressBarProps {
  value: number
  label: string
  className?: string
  showValue?: boolean
  tone?: 'brand' | 'success' | 'warning' | 'muted'
}

const tones = {
  brand: 'bg-brand',
  success: 'bg-success',
  warning: 'bg-warning',
  muted: 'bg-muted-foreground/40',
}

/** Accessible progress bar; `value` is a 0–1 ratio. */
export function ProgressBar({ value, label, className, showValue = false, tone = 'brand' }: ProgressBarProps) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div className={cn('h-full rounded-full transition-[width]', tones[tone])} style={{ width: `${pct}%` }} />
      </div>
      {showValue && <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">{pct}%</span>}
    </div>
  )
}
