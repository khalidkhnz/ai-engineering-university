import type { CurriculumModule } from '@/content/build-curriculum'
import type { MasteryStatus } from '../progress/mastery'

const nodeId = (id: string) => `m_${id.replace(/-/g, '_')}`
const label = (text: string) => text.replace(/"/g, "'")

/**
 * Mermaid flowchart of one phase's modules and the prerequisites that feed them
 * (prerequisites from earlier phases are drawn dashed).
 */
export function phaseDependencyChart(modules: CurriculumModule[], phaseId: string, statusOf: (moduleId: string) => MasteryStatus): string {
  const byId = new Map(modules.map((m) => [m.id, m]))
  const inPhase = modules.filter((m) => m.phaseId === phaseId)
  const external = new Set(inPhase.flatMap((m) => m.prerequisites).filter((id) => byId.get(id)?.phaseId !== phaseId))
  const lines = ['flowchart LR']
  for (const id of external) {
    const m = byId.get(id)
    if (m) lines.push(`  ${nodeId(id)}(["${label(m.title)}"]):::external`)
  }
  for (const m of inPhase) {
    const status = statusOf(m.id)
    const cls =
      status === 'unavailable'
        ? 'outline'
        : status === 'mastered' || status === 'assessed'
          ? 'done'
          : status === 'not-started'
            ? 'ready'
            : 'active'
    lines.push(`  ${nodeId(m.id)}["${label(m.title)}"]:::${cls}`)
  }
  for (const m of inPhase) {
    for (const dep of m.prerequisites) {
      if (!byId.has(dep)) continue
      lines.push(`  ${nodeId(dep)} ${external.has(dep) ? '-.->' : '-->'} ${nodeId(m.id)}`)
    }
  }
  lines.push(
    '  classDef outline stroke-dasharray: 4 3,opacity:0.75',
    '  classDef external stroke-dasharray: 2 2,opacity:0.6',
    '  classDef done stroke:#16a34a,stroke-width:2px',
    '  classDef active stroke:#4f6bed,stroke-width:2px',
    '  classDef ready stroke-width:1.5px',
  )
  return lines.join('\n')
}
