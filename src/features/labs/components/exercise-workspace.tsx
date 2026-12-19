import { Check, ExternalLink } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { DifficultyBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Exercise } from '@/content/schema'
import { COMPETENCY_LABELS } from '@/constants/competencies'
import { useLearningStore } from '@/stores/learning-store'

interface ExerciseWorkspaceProps {
  exercise: Exercise
  moduleId: string
  children?: ReactNode
}

/**
 * Records practical evidence. Nothing is executed here: the learner builds the
 * solution in their own environment and records what they did.
 */
export function ExerciseWorkspace({ exercise, moduleId, children }: ExerciseWorkspaceProps) {
  const saved = useLearningStore((s) => s.exercises[exercise.id])
  const saveExercise = useLearningStore((s) => s.saveExercise)
  const [implementation, setImplementation] = useState(saved?.implementation ?? '')
  const [notes, setNotes] = useState(saved?.notes ?? '')
  const [repoUrl, setRepoUrl] = useState(saved?.repoUrl ?? '')
  const [selfScore, setSelfScore] = useState<number | undefined>(saved?.selfScore)
  const [savedAt, setSavedAt] = useState<number | null>(null)

  const save = async (status: 'in-progress' | 'done') => {
    await saveExercise({ exerciseId: exercise.id, moduleId, status, implementation, notes, repoUrl, selfScore })
    setSavedAt(Date.now())
  }

  const validUrl = repoUrl === '' || /^https?:\/\/\S+$/.test(repoUrl)
  const canFinish = (implementation.trim() !== '' || repoUrl.trim() !== '') && selfScore !== undefined && validUrl

  return (
    <section
      className="not-prose my-8 rounded-xl border p-5"
      aria-label={`Exercise: ${exercise.title}`}
      data-testid={`exercise-${exercise.id}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Exercise</span>
        <DifficultyBadge difficulty={exercise.difficulty} />
        {saved?.status === 'done' && (
          <span className="inline-flex items-center gap-1 text-xs text-success">
            <Check className="size-3" /> Done
          </span>
        )}
      </div>
      <h3 className="mt-2 font-semibold">{exercise.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{exercise.summary}</p>
      {children && <div className="lesson-prose prose prose-sm mt-3 max-w-none dark:prose-invert">{children}</div>}
      <div className="mt-2 text-xs text-muted-foreground">
        Evidence for: {exercise.competencies.map((c) => COMPETENCY_LABELS[c]).join(', ')}
      </div>

      <div className="mt-5 grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor={`${exercise.id}-impl`}>Your implementation (paste code or describe it)</Label>
          <Textarea
            id={`${exercise.id}-impl`}
            rows={6}
            className="font-mono text-xs"
            value={implementation}
            onChange={(e) => setImplementation(e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${exercise.id}-notes`}>Solution notes: what broke, what you learned</Label>
          <Textarea id={`${exercise.id}-notes`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${exercise.id}-repo`}>Repository or gist link (optional)</Label>
          <div className="flex gap-2">
            <Input
              id={`${exercise.id}-repo`}
              type="url"
              placeholder="https://github.com/…"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              aria-invalid={!validUrl}
            />
            {repoUrl && validUrl && (
              <Button variant="outline" size="icon" asChild>
                <a href={repoUrl} target="_blank" rel="noreferrer" aria-label="Open link">
                  <ExternalLink />
                </a>
              </Button>
            )}
          </div>
        </div>
        <div className="grid gap-1.5">
          <span className="text-sm font-medium" id={`${exercise.id}-score`}>
            Self-evaluation (1 = barely works, 5 = production quality and fully understood)
          </span>
          <div className="flex gap-1.5" role="radiogroup" aria-labelledby={`${exercise.id}-score`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Button
                key={n}
                type="button"
                size="sm"
                role="radio"
                aria-checked={selfScore === n}
                variant={selfScore === n ? 'default' : 'outline'}
                onClick={() => setSelfScore(n)}
              >
                {n}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => void save('in-progress')}>
            Save draft
          </Button>
          <Button
            onClick={() => void save('done')}
            disabled={!canFinish}
            title={canFinish ? undefined : 'Add your implementation or a link, and a self-score'}
          >
            Mark exercise done
          </Button>
          {savedAt && (
            <span className="text-xs text-muted-foreground" role="status">
              Saved.
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
