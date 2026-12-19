import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Recommendation } from '@/services/recommendations/rules'

export function RecommendationList({ items }: { items: Recommendation[] }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">Nothing to recommend yet.</p>
  return (
    <ul className="divide-y rounded-xl border">
      {items.map((r) => (
        <li key={r.id}>
          <Link to={r.href} className="flex items-center gap-4 p-4 hover:bg-accent/40">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{r.title}</div>
              <div className="text-xs text-muted-foreground">Why: {r.reason}</div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
