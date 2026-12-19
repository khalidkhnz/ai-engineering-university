import type { ReactNode } from 'react'
import { registry } from '@/content/registry'
import { ExerciseWorkspace } from '@/features/labs/components/exercise-workspace'

export function ExerciseBlock({ id, children }: { id: string; children?: ReactNode }) {
  const exercise = registry.getExercise(id)
  const module = registry.modules.find((m) => m.exercises.some((e) => e.id === id))
  if (!exercise || !module)
    return (
      <p role="alert" className="text-destructive">
        Unknown exercise “{id}”.
      </p>
    )
  return (
    <ExerciseWorkspace exercise={exercise} moduleId={module.id}>
      {children}
    </ExerciseWorkspace>
  )
}
