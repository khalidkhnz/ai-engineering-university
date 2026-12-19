import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Assessment } from '@/content/schema'
import { scoreRatio } from '@/services/assessments/scoring'
import { useLearningStore } from '@/stores/learning-store'
import type { Answer } from '@/types/learner'
import { QuestionInput } from './question-input'
import { QuestionReview } from './question-review'

interface AssessmentRunnerProps {
  assessment: Assessment
  /** Open an existing attempt in review mode. */
  attemptId?: string
}

export function AssessmentRunner({ assessment, attemptId: initialAttemptId }: AssessmentRunnerProps) {
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [attemptId, setAttemptId] = useState<string | undefined>(initialAttemptId)
  const [submitting, setSubmitting] = useState(false)
  const attempt = useLearningStore((s) => s.attempts.find((a) => a.id === attemptId))
  const submitAttempt = useLearningStore((s) => s.submitAttempt)
  const gradeAnswer = useLearningStore((s) => s.gradeAnswer)

  const unanswered = assessment.questions.filter((q) => {
    const a = answers[q.id]
    if (!a) return true
    if (a.kind === 'text') return a.value.trim() === ''
    if (a.kind === 'multiple') return a.optionIds.length === 0
    return false
  }).length

  const submit = async () => {
    if (unanswered > 0 && !window.confirm(`${unanswered} question(s) are unanswered and will score zero. Submit anyway?`)) return
    setSubmitting(true)
    try {
      const created = await submitAttempt(assessment, answers, startedAt)
      setAttemptId(created.id)
    } finally {
      setSubmitting(false)
    }
  }

  const retake = () => {
    setAnswers({})
    setAttemptId(undefined)
    setStartedAt(Date.now())
  }

  if (attempt) {
    const ratio = scoreRatio(attempt.total)
    const passed = ratio >= assessment.passingScore
    return (
      <div className="space-y-4" data-testid="assessment-review">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
          <div>
            <div className="text-sm text-muted-foreground">{attempt.pendingSelfGrade ? 'Provisional score' : 'Score'}</div>
            <div className="text-2xl font-semibold tabular-nums" data-testid="assessment-score">
              {Math.round(ratio * 100)}%
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {attempt.total.earned.toFixed(1).replace(/\.0$/, '')} / {attempt.total.max} points
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {attempt.pendingSelfGrade
                ? 'Grade your written answers below. Until then this attempt does not count toward mastery.'
                : passed
                  ? `Passed (pass mark ${Math.round(assessment.passingScore * 100)}%).`
                  : `Below the ${Math.round(assessment.passingScore * 100)}% pass mark. Review the explanations and retake.`}
            </p>
          </div>
          <Button variant="outline" onClick={retake}>
            <RotateCcw /> Retake
          </Button>
        </div>
        {assessment.questions.map((q, i) => (
          <QuestionReview
            key={q.id}
            question={q}
            index={i}
            answer={attempt.answers[q.id]}
            selfGrade={attempt.selfGrades[q.id]}
            onGrade={(g) => void gradeAnswer(assessment, attempt.id, q.id, g)}
          />
        ))}
      </div>
    )
  }

  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault()
        void submit()
      }}
      data-testid="assessment-form"
    >
      {assessment.questions.map((q, i) => (
        <QuestionInput
          key={q.id}
          question={q}
          index={i}
          answer={answers[q.id]}
          onChange={(a) => setAnswers((prev) => ({ ...prev, [q.id]: a }))}
        />
      ))}
      <div className="flex items-center gap-3 border-t pt-4">
        <Button type="submit" disabled={submitting}>
          Submit answers
        </Button>
        <span className="text-xs text-muted-foreground">
          Answers and explanations appear after you submit. {unanswered > 0 && `${unanswered} unanswered.`}
        </span>
      </div>
    </form>
  )
}
