import type { Question } from '@/content/schema'
import { RichText } from '@/components/shared/rich-text'
import { Textarea } from '@/components/ui/textarea'
import type { Answer } from '@/types/learner'
import { cn } from 'cn'

interface QuestionInputProps {
  question: Question
  index: number
  answer: Answer | undefined
  onChange(answer: Answer): void
  disabled?: boolean
}

const optionClass =
  'flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors hover:bg-accent/50 has-[:checked]:border-brand has-[:checked]:bg-brand/5 has-[:disabled]:cursor-default'

export function QuestionInput({ question: q, index, answer, onChange, disabled }: QuestionInputProps) {
  const name = `q-${q.id}`
  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="mb-3 text-sm font-medium">
        <span className="mr-2 text-muted-foreground tabular-nums">{index + 1}.</span>
        {q.type === 'multiple' && <span className="mr-2 text-xs font-normal text-muted-foreground">(select all that apply)</span>}
        <RichText text={q.prompt} className="inline [&>p]:inline" />
      </legend>
      {q.type === 'scenario' && q.scenario && <RichText text={q.scenario} className="rounded-lg border bg-muted/40 p-3 text-sm" />}
      {q.type === 'single' &&
        q.options.map((o) => (
          <label key={o.id} className={optionClass}>
            <input
              type="radio"
              name={name}
              className="mt-0.5 accent-[var(--brand)]"
              checked={answer?.kind === 'single' && answer.optionId === o.id}
              onChange={() => onChange({ kind: 'single', optionId: o.id })}
            />
            <RichText text={o.label} />
          </label>
        ))}
      {q.type === 'multiple' &&
        q.options.map((o) => {
          const selected = answer?.kind === 'multiple' ? answer.optionIds : []
          return (
            <label key={o.id} className={optionClass}>
              <input
                type="checkbox"
                className="mt-0.5 accent-[var(--brand)]"
                checked={selected.includes(o.id)}
                onChange={(e) =>
                  onChange({
                    kind: 'multiple',
                    optionIds: e.target.checked ? [...selected, o.id] : selected.filter((id) => id !== o.id),
                  })
                }
              />
              <RichText text={o.label} />
            </label>
          )
        })}
      {q.type === 'true-false' && (
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((v) => (
            <label key={String(v)} className={cn(optionClass, 'justify-center')}>
              <input
                type="radio"
                name={name}
                className="accent-[var(--brand)]"
                checked={answer?.kind === 'boolean' && answer.value === v}
                onChange={() => onChange({ kind: 'boolean', value: v })}
              />
              {v ? 'True' : 'False'}
            </label>
          ))}
        </div>
      )}
      {(q.type === 'short-answer' || q.type === 'scenario') && (
        <Textarea
          aria-label={`Answer to question ${index + 1}`}
          rows={5}
          placeholder="Write your answer as you would explain it in an interview."
          value={answer?.kind === 'text' ? answer.value : ''}
          onChange={(e) => onChange({ kind: 'text', value: e.target.value })}
        />
      )}
    </fieldset>
  )
}
