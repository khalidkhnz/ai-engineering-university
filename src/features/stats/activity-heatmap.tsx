import { useState } from 'react'
import { addDays, formatDuration, toLocalDate } from '@/lib/dates'
import type { StudyDay } from '@/types/learner'

const WEEKS = 16

export function ActivityHeatmap({ days }: { days: Record<string, StudyDay> }) {
  const [now] = useState(() => new Date())
  const weekday = now.getDay()
  const start = addDays(toLocalDate(now.getTime()), -(WEEKS * 7 - 1) - weekday)
  const cells = Array.from({ length: WEEKS * 7 + weekday }, (_, i) => addDays(start, i))
  const level = (d?: StudyDay) => {
    if (!d) return 0
    const minutes = d.seconds / 60
    if (minutes >= 60) return 4
    if (minutes >= 25) return 3
    if (minutes >= 5 || d.lessonsCompleted > 0) return 2
    return d.assessmentsTaken > 0 || minutes > 0 ? 1 : 0
  }
  const shades = ['bg-muted', 'bg-brand/25', 'bg-brand/45', 'bg-brand/70', 'bg-brand']
  return (
    <div>
      <div
        className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto"
        role="img"
        aria-label={`Study activity over the last ${WEEKS} weeks`}
      >
        {cells.map((date) => {
          const d = days[date]
          return (
            <div
              key={date}
              className={`size-3 rounded-[3px] ${shades[level(d)]}`}
              title={`${date}: ${d ? formatDuration(d.seconds) : 'no activity'}`}
            />
          )
        })}
      </div>
      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
        Less{' '}
        {shades.map((s) => (
          <span key={s} className={`size-3 rounded-[3px] ${s}`} />
        ))}{' '}
        More
      </div>
    </div>
  )
}
