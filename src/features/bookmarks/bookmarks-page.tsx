import { Bookmark, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { registry } from '@/content/registry'
import { formatRelative } from '@/lib/dates'
import { useLearningStore } from '@/stores/learning-store'

export default function BookmarksPage() {
  const bookmarks = useLearningStore((s) => s.bookmarks)
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark)
  const items = Object.values(bookmarks).sort((a, b) => b.createdAt - a.createdAt)
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Bookmarks" description="Lessons you saved to come back to." />
      {items.length === 0 ? (
        <EmptyState icon={Bookmark} title="No bookmarks yet" description="Use the Bookmark button at the end of any lesson." />
      ) : (
        <ul className="divide-y rounded-xl border" data-testid="bookmark-list">
          {items.map((b) => {
            const lesson = registry.getLesson(b.lessonId)
            const module = lesson && registry.getModule(lesson.moduleId)
            return (
              <li key={b.lessonId} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  {lesson && module ? (
                    <Link to={`/learn/${module.slug}/${lesson.slug}`} className="font-medium hover:underline">
                      {lesson.title}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Removed lesson ({b.lessonId})</span>
                  )}
                  <div className="text-xs text-muted-foreground">
                    {module?.title} · saved {formatRelative(b.createdAt)}
                  </div>
                </div>
                <Button variant="ghost" size="icon-sm" aria-label="Remove bookmark" onClick={() => void toggleBookmark(b.lessonId)}>
                  <Trash2 />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
