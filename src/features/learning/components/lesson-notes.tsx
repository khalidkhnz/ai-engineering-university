import { NotebookPen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { formatRelative } from '@/lib/dates'
import { useLearningStore } from '@/stores/learning-store'

export function LessonNotes({ lessonId, lessonTitle }: { lessonId: string; lessonTitle: string }) {
  const allNotes = useLearningStore((s) => s.notes)
  const notes = allNotes.filter((n) => n.lessonId === lessonId)
  const saveNote = useLearningStore((s) => s.saveNote)
  const deleteNote = useLearningStore((s) => s.deleteNote)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const add = async () => {
    if (!body.trim()) return
    await saveNote({ lessonId, title: title.trim() || lessonTitle, body: body.trim() })
    setTitle('')
    setBody('')
  }

  return (
    <section className="space-y-4 rounded-xl border p-5" aria-label="Lesson notes" data-testid="lesson-notes">
      <h2 className="flex items-center gap-2 font-semibold">
        <NotebookPen className="size-4" aria-hidden /> My notes on this lesson
      </h2>
      <div className="grid gap-2">
        <Input placeholder="Title (optional)" aria-label="Note title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea
          placeholder="What clicked, what didn't, what to revisit…"
          aria-label="Note body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <div>
          <Button size="sm" onClick={() => void add()} disabled={!body.trim()}>
            Save note
          </Button>
        </div>
      </div>
      {notes.length > 0 && (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg border bg-muted/30 p-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium">{n.title}</div>
                <Button variant="ghost" size="icon-xs" aria-label={`Delete note ${n.title}`} onClick={() => void deleteNote(n.id)}>
                  <Trash2 />
                </Button>
              </div>
              <p className="mt-1 whitespace-pre-wrap">{n.body}</p>
              <div className="mt-1 text-xs text-muted-foreground">{formatRelative(n.updatedAt)}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
