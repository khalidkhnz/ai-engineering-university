import type { z } from 'zod'
import type { moduleOutlineSchema, phaseSchema } from '../schema'

export interface PhaseDefinition {
  phase: z.input<typeof phaseSchema>
  modules: z.input<typeof moduleOutlineSchema>[]
}
