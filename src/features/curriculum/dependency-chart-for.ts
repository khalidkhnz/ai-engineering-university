import { registry } from '@/content/registry'
import { phaseDependencyChart } from '@/services/curriculum/dependency-chart'
import type { MasteryStatus } from '@/services/progress/mastery'

export const dependencyChartFor = (phaseId: string, statusOf: (id: string) => MasteryStatus) =>
  phaseDependencyChart(registry.modules, phaseId, statusOf)
