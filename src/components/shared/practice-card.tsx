import { Eye } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useLearningStore } from '@/stores/learning-store'
import type { SelfGrade } from '@/types/learner'

interface PracticeCardProps {
  itemId: string
  kind: 'interview' | 'debugging'
  header: ReactNode
  body: ReactNode
  primaryLabel: string
  secondaryLabel?: string
  /** Shown only after the learner commits an answer (or explicitly gives up). */
  solution: ReactNode
}

/** Attempt first, then reveal: the shared flow for interview questions and debugging challenges. */
export function PracticeCard({ itemId, kind, header, body, primaryLabel, secondaryLabel, solution }: PracticeCardProps) {
  const record = useLearningStore((s) => s.practice[itemId])
  const savePractice = useLearningStore((s) => s.savePractice)
  const [response, setResponse] = useState(record?.response ?? '')
  const [secondary, setSecondary] = useState(record?.secondary ?? '')
  const revealed = record?.revealed ?? false
  const attempted = response.trim() !== '' && (!secondaryLabel || secondary.trim() !== '')

  const save = (patch: { revealed?: boolean; selfGrade?: SelfGrade }) =>
    savePractice({
      itemId,
      kind,
      response,
      secondary,
      revealed: patch.revealed ?? revealed,
      selfGrade: patch.selfGrade ?? record?.selfGrade,
    })

  const reveal = () => {
    if (!attempted && !window.confirm('Reveal without answering? Attempting first is what builds recall.')) return
    void save({ revealed: true })
  }

  return (
    <article className="space-y-4 rounded-xl border p-5">
      {header}
      {body}
      <div className="grid gap-1.5">
        <Label htmlFor={`${itemId}-a`}>{primaryLabel}</Label>
        <Textarea id={`${itemId}-a`} rows={5} value={response} onChange={(e) => setResponse(e.target.value)} onBlur={() => void save({})} />
      </div>
      {secondaryLabel && (
        <div className="grid gap-1.5">
          <Label htmlFor={`${itemId}-b`}>{secondaryLabel}</Label>
          <Textarea
            id={`${itemId}-b`}
            rows={3}
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
            onBlur={() => void save({})}
          />
        </div>
      )}
      {!revealed ? (
        <Button variant="outline" onClick={reveal} data-testid={`reveal-${itemId}`}>
          <Eye /> Reveal model answer
        </Button>
      ) : (
        <div className="space-y-4 border-t pt-4" data-testid={`solution-${itemId}`}>
          {solution}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Grade yourself">
            <span className="text-xs text-muted-foreground">How did you do?</span>
            {([0, 0.5, 1] as const).map((g) => (
              <Button
                key={g}
                size="xs"
                variant={record?.selfGrade === g ? 'default' : 'outline'}
                onClick={() => void save({ selfGrade: g })}
              >
                {g === 0 ? 'Missed it' : g === 0.5 ? 'Partly' : 'Nailed it'}
              </Button>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
