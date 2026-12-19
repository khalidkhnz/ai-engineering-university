import { Lightbulb, MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { DifficultyBadge } from '@/components/shared/badges'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { PracticeCard } from '@/components/shared/practice-card'
import { RichText } from '@/components/shared/rich-text'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { registry } from '@/content/registry'
import type { InterviewQuestion } from '@/content/schema'

const selectClass = 'h-8 rounded-md border bg-background px-2 text-sm'

function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0)
  if (hints.length === 0) return null
  return (
    <div className="space-y-2">
      {hints.slice(0, shown).map((h, i) => (
        <div key={i} className="flex gap-2 rounded-lg bg-muted/50 p-3 text-sm">
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
          <RichText text={h} />
        </div>
      ))}
      {shown < hints.length && (
        <Button variant="ghost" size="sm" onClick={() => setShown((n) => n + 1)}>
          <Lightbulb /> Show hint {shown + 1} of {hints.length}
        </Button>
      )}
    </div>
  )
}

function InterviewCard({ q }: { q: InterviewQuestion }) {
  return (
    <PracticeCard
      itemId={q.id}
      kind="interview"
      primaryLabel="Your answer (say it out loud, then write the outline)"
      header={
        <div className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={q.difficulty} />
          <Badge variant="outline" className="capitalize">
            {q.category.replace('-', ' ')}
          </Badge>
          <span className="text-xs text-muted-foreground">{registry.getModule(q.moduleId)?.title}</span>
        </div>
      }
      body={
        <>
          <RichText text={q.question} className="font-medium" />
          <Hints hints={q.hints} />
        </>
      }
      solution={
        <>
          <div>
            <div className="text-xs font-medium text-muted-foreground">What interviewers listen for</div>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
              {q.criteria.map((c) => (
                <li key={c}>
                  <RichText text={c} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg bg-muted/50 p-4 text-sm">
            <div className="mb-1 text-xs font-medium text-muted-foreground">Model answer</div>
            <RichText text={q.modelAnswer} />
          </div>
          {q.followUps.length > 0 && (
            <div>
              <div className="text-xs font-medium text-muted-foreground">Likely follow-ups: answer these too</div>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                {q.followUps.map((f) => (
                  <li key={f}>
                    <RichText text={f} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      }
    />
  )
}

export default function InterviewPage() {
  const [params, setParams] = useSearchParams()
  const filters = { module: params.get('module') ?? '', difficulty: params.get('difficulty') ?? '', category: params.get('category') ?? '' }
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const questions = registry.interviews.filter(
    (q) =>
      (!filters.module || q.moduleId === filters.module) &&
      (!filters.difficulty || q.difficulty === filters.difficulty) &&
      (!filters.category || q.category === filters.category),
  )
  const modules = registry.modules.filter((m) => registry.interviews.some((q) => q.moduleId === m.id))

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Interview preparation"
        description="Answer first, then reveal. Model answers and follow-ups stay hidden until you commit to an answer."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        <select className={selectClass} aria-label="Module" value={filters.module} onChange={(e) => set('module', e.target.value)}>
          <option value="">All modules</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          aria-label="Difficulty"
          value={filters.difficulty}
          onChange={(e) => set('difficulty', e.target.value)}
        >
          <option value="">Any difficulty</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select className={selectClass} aria-label="Category" value={filters.category} onChange={(e) => set('category', e.target.value)}>
          <option value="">Any category</option>
          <option value="conceptual">Conceptual</option>
          <option value="coding">Coding</option>
          <option value="system-design">System design</option>
          <option value="debugging">Debugging</option>
          <option value="scenario">Scenario</option>
        </select>
      </div>
      {questions.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="No questions match"
          description="Interview questions are added with each written module."
        />
      ) : (
        <div className="space-y-6">
          {questions.map((q) => (
            <InterviewCard key={q.id} q={q} />
          ))}
        </div>
      )}
    </div>
  )
}
