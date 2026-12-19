import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { MasteryBadge } from '@/components/shared/badges'
import { ResourceList } from '@/components/shared/resource-list'
import { registry, type CurriculumLesson, type CurriculumModule } from '@/content/registry'
import { useOverview } from '@/hooks/use-overview'
import { cn } from 'cn'
import type { Heading } from '../hooks/use-headings'

interface LessonAsideProps {
  lesson: CurriculumLesson
  module: CurriculumModule
  headings: Heading[]
  activeId?: string
  onNavigate?: () => void
}

function AsideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2" aria-label={title}>
      <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  )
}

export function LessonAside({ lesson, module, headings, activeId, onNavigate }: LessonAsideProps) {
  const overview = useOverview()
  return (
    <div className="space-y-7">
      {headings.length > 0 && (
        <AsideSection title="On this page">
          <ul className="space-y-1 border-l text-sm">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  onClick={onNavigate}
                  className={cn(
                    '-ml-px block border-l border-transparent py-0.5 text-muted-foreground hover:text-foreground',
                    h.level === 3 ? 'pl-6' : 'pl-3',
                    activeId === h.id && 'border-brand font-medium text-foreground',
                  )}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </AsideSection>
      )}
      <AsideSection title="Objectives">
        <ul className="list-disc space-y-1.5 pl-4 text-sm">
          {lesson.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </AsideSection>
      {module.prerequisites.length > 0 && (
        <AsideSection title="Prerequisites">
          <ul className="space-y-1.5 text-sm">
            {module.prerequisites.map((id) => {
              const m = registry.getModule(id)
              if (!m) return null
              return (
                <li key={id} className="flex items-center justify-between gap-2">
                  <Link to={`/courses/${m.slug}`} className="hover:underline">
                    {m.title}
                  </Link>
                  <MasteryBadge status={overview.byModule.get(id)?.status ?? 'unavailable'} className="shrink-0" />
                </li>
              )
            })}
          </ul>
        </AsideSection>
      )}
      {lesson.keyConcepts.length > 0 && (
        <AsideSection title="Key concepts">
          <div className="flex flex-wrap gap-1.5">
            {lesson.keyConcepts.map((k) => (
              <span key={k} className="rounded-md border px-2 py-0.5 text-xs">
                {k}
              </span>
            ))}
          </div>
        </AsideSection>
      )}
      {lesson.resources.length > 0 && (
        <AsideSection title="Resources">
          <ResourceList resources={lesson.resources} />
        </AsideSection>
      )}
    </div>
  )
}
