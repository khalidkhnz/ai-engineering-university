import { BookOpen, FileCode2, FileText, GraduationCap, Library, Newspaper, ScrollText, Video } from 'lucide-react'
import type { Resource } from '@/content/schema'

const icons = {
  paper: ScrollText,
  docs: FileText,
  article: Newspaper,
  video: Video,
  repo: FileCode2,
  book: BookOpen,
  spec: Library,
  course: GraduationCap,
}

export function ResourceList({ resources }: { resources: Resource[] }) {
  if (resources.length === 0) return null
  return (
    <ul className="space-y-2.5">
      {resources.map((r) => {
        const Icon = icons[r.kind]
        return (
          <li key={r.url} className="flex gap-2 text-sm">
            <Icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="min-w-0">
              <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-brand hover:underline">
                {r.title}
              </a>
              {r.note && <p className="text-xs text-muted-foreground">{r.note}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
