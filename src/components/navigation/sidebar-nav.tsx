import { GraduationCap } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { NAV_GROUPS } from '@/app/config/navigation'
import { cn } from 'cn'

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex h-full flex-col gap-6 overflow-y-auto px-3 py-4">
      <Link to="/" onClick={onNavigate} className="flex items-center gap-2 px-2 font-semibold tracking-tight">
        <span className="flex size-7 items-center justify-center rounded-md bg-brand text-brand-foreground">
          <GraduationCap className="size-4" aria-hidden />
        </span>
        <span className="leading-tight">
          AI Engineering
          <span className="block text-xs font-normal text-muted-foreground">University</span>
        </span>
      </Link>
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <div className="mb-1 px-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">{group.label}</div>
          <ul className="space-y-0.5">
            {group.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                      isActive && 'bg-accent font-medium text-foreground',
                    )
                  }
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
