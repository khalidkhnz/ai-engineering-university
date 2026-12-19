import { AlertTriangle, Info, Lightbulb, ShieldAlert, Sparkles, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from 'cn'

type CalloutType = 'note' | 'tip' | 'warning' | 'danger' | 'insight' | 'interview'

const config: Record<CalloutType, { icon: LucideIcon; label: string; className: string }> = {
  note: { icon: Info, label: 'Note', className: 'border-brand/30 bg-brand/5 [&_svg.callout-icon]:text-brand' },
  tip: { icon: Lightbulb, label: 'Tip', className: 'border-success/30 bg-success/5 [&_svg.callout-icon]:text-success' },
  warning: { icon: AlertTriangle, label: 'Common mistake', className: 'border-warning/40 bg-warning/5 [&_svg.callout-icon]:text-warning' },
  danger: {
    icon: ShieldAlert,
    label: 'Security',
    className: 'border-destructive/30 bg-destructive/5 [&_svg.callout-icon]:text-destructive',
  },
  insight: { icon: Sparkles, label: 'Key insight', className: 'border-brand/30 bg-brand/5 [&_svg.callout-icon]:text-brand' },
  interview: {
    icon: Sparkles,
    label: 'Interview angle',
    className: 'border-foreground/15 bg-muted/50 [&_svg.callout-icon]:text-foreground',
  },
}

export function Callout({ type = 'note', title, children }: { type?: CalloutType; title?: string; children: ReactNode }) {
  const { icon: Icon, label, className } = config[type]
  return (
    <aside className={cn('my-6 rounded-xl border px-4 py-3', className)} aria-label={title ?? label}>
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="callout-icon size-4" aria-hidden />
        {title ?? label}
      </div>
      <div className="mt-1 text-[0.95em] [&>p]:my-2 [&>p:last-child]:mb-0">{children}</div>
    </aside>
  )
}
