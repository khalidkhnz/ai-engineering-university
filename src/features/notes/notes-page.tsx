import { NotebookPen, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { registry } from '@/content/registry'
import { formatRelative } from '@/lib/dates'
import { useLearningStore } from '@/stores/learning-store'

export default function NotesPage() {
  const notes = useLearningStore((s) => s.notes)
  const saveNote = useLearningStore((s) => s.saveNote)
  const deleteNote = useLearningStore((s) => s.deleteNote)
  const [editing, setEditing] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [filter, setFilter] = useState('')

  const startEdit = (id: string | null) => {
    const n = notes.find((x) => x.id === id)
    setEditing(id ?? 'new')
    setTitle(n?.title ?? '')
    setBody(n?.body ?? '')
  }
  const save = async () => {
    if (!body.trim()) return
    const existing = editing && editing !== 'new' ? notes.find((n) => n.id === editing) : undefined
    await saveNote({ id: existing?.id, lessonId: existing?.lessonId, title: title.trim() || 'Untitled note', body: body.trim() })
    setEditing(null)
  }
  const visible = notes.filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(filter.toLowerCase()))

  const editor = (
    <div className="space-y-2 rounded-xl border p-4">
      <Input aria-label="Note title" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Textarea aria-label="Note body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => void save()} disabled={!body.trim()}>
          Save
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
          Cancel
        </Button>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="My notes"
        description="Notes from lessons and standalone notes."
        actions={<Button onClick={() => startEdit(null)}>New note</Button>}
      />
      {editing === 'new' && <div className="mb-6">{editor}</div>}
      {notes.length > 0 && (
        <Input
          className="mb-4"
          aria-label="Filter notes"
          placeholder="Filter notes"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      )}
      {notes.length === 0 && editing !== 'new' ? (
        <EmptyState
          icon={NotebookPen}
          title="No notes yet"
          description="Write notes at the end of any lesson, or create a standalone note."
        />
      ) : (
        <ul className="space-y-3" data-testid="notes-list">
          {visible.map((n) => {
            const lesson = n.lessonId ? registry.getLesson(n.lessonId) : undefined
            return (
              <li key={n.id}>
                {editing === n.id ? (
                  editor
                ) : (
                  <article className="rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-medium">{n.title}</h2>
                      <div className="flex shrink-0 gap-1">
                        <Button variant="ghost" size="icon-xs" aria-label={`Edit ${n.title}`} onClick={() => startEdit(n.id)}>
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Delete ${n.title}`}
                          onClick={() => window.confirm('Delete this note?') && void deleteNote(n.id)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-1 text-sm whitespace-pre-wrap">{n.body}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                      {lesson && (
                        <Link to={`/learn/${lesson.moduleSlug}/${lesson.slug}`} className="text-brand hover:underline">
                          {lesson.title}
                        </Link>
                      )}
                      {lesson && ' · '}updated {formatRelative(n.updatedAt)}
                    </div>
                  </article>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
