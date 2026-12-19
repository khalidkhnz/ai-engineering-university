import { Check, CircleDashed, X } from 'lucide-react'
import { RichText } from '@/components/shared/rich-text'
import { Button } from '@/components/ui/button'
import type { Question } from '@/content/schema'
import { COMPETENCY_LABELS } from '@/constants/competencies'
import { questionCredit } from '@/services/assessments/scoring'
import type { Answer, SelfGrade } from '@/types/learner'
import { cn } from 'cn'

interface QuestionReviewProps {
  question: Question
  index: number
  answer: Answer | undefined
  selfGrade: SelfGrade | undefined
  onGrade(grade: SelfGrade): void
}

const gradeOptions: { value: SelfGrade; label: string }[] = [
  { value: 0, label: 'Missed it' },
  { value: 0.5, label: 'Partly right' },
  { value: 1, label: 'Got it' },
]

function describeAnswer(q: Question, a: Answer | undefined): string {
  if (!a) return 'No answer'
  if (a.kind === 'single' && q.type === 'single') return q.options.find((o) => o.id === a.optionId)?.label ?? a.optionId
  if (a.kind === 'multiple' && q.type === 'multiple')
    return a.optionIds.map((id) => q.options.find((o) => o.id === id)?.label ?? id).join('; ') || 'No answer'
  if (a.kind === 'boolean') return a.value ? 'True' : 'False'
  if (a.kind === 'text') return a.value.trim() || 'No answer'
  return 'No answer'
}

function describeCorrect(q: Question): string | null {
  if (q.type === 'single') return q.options.find((o) => o.id === q.correct)?.label ?? null
  if (q.type === 'multiple') return q.correct.map((id) => q.options.find((o) => o.id === id)?.label ?? id).join('; ')
  if (q.type === 'true-false') return q.correct ? 'True' : 'False'
  return null
}

export function QuestionReview({ question: q, index, answer, selfGrade, onGrade }: QuestionReviewProps) {
  const credit = questionCredit(q, answer, selfGrade)
  const hasText = answer?.kind === 'text' && answer.value.trim() !== ''
  const Icon = credit === null ? CircleDashed : credit >= 1 ? Check : X
  return (
    <article className="space-y-3 rounded-xl border p-4" aria-label={`Question ${index + 1} review`}>
      <div className="flex items-start gap-3">
        <Icon
          className={cn(
            'mt-0.5 size-4 shrink-0',
            credit === null ? 'text-muted-foreground' : credit >= 1 ? 'text-success' : credit > 0 ? 'text-warning' : 'text-destructive',
          )}
          aria-label={credit === null ? 'Awaiting your grade' : credit >= 1 ? 'Correct' : credit > 0 ? 'Partially correct' : 'Incorrect'}
        />
        <div className="min-w-0 flex-1 space-y-3 text-sm">
          <div className="font-medium">
            <span className="mr-2 text-muted-foreground">{index + 1}.</span>
            <RichText text={q.prompt} className="inline [&>p]:inline" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Your answer</div>
            <RichText text={describeAnswer(q, answer)} />
          </div>
          {describeCorrect(q) && (
            <div>
              <div className="text-xs text-muted-foreground">Correct answer</div>
              <RichText text={describeCorrect(q) ?? ''} />
            </div>
          )}
          {(q.type === 'short-answer' || q.type === 'scenario') && (
            <>
              <div>
                <div className="text-xs text-muted-foreground">A strong answer covers</div>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {q.criteria.map((c) => (
                    <li key={c}>
                      <RichText text={c} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <div className="mb-1 text-xs text-muted-foreground">Model answer</div>
                <RichText text={q.modelAnswer} />
              </div>
              {hasText && (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Grade your answer">
                  <span className="text-xs text-muted-foreground">Grade yourself against the criteria:</span>
                  {gradeOptions.map((g) => (
                    <Button
                      key={g.value}
                      size="xs"
                      variant={selfGrade === g.value ? 'default' : 'outline'}
                      onClick={() => onGrade(g.value)}
                    >
                      {g.label}
                    </Button>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="border-t pt-3 text-muted-foreground">
            <RichText text={q.explanation} />
          </div>
          <div className="text-xs text-muted-foreground">Competency: {COMPETENCY_LABELS[q.competency]}</div>
        </div>
      </div>
    </article>
  )
}
