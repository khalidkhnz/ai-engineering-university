import type { PhaseDefinition } from './types'

const phaseId = 'ai-system-design'

export default {
  phase: {
    id: phaseId,
    order: 13,
    title: 'Advanced AI System Design',
    summary: 'A repeatable method for AI system design, applied to twelve full case studies.',
    outcome: 'Design and defend enterprise AI architectures with numbers for latency, cost and scale.',
  },
  modules: [
    {
      id: 'system-design-method',
      slug: 'system-design-method',
      phaseId,
      title: 'The AI System Design Method',
      description: 'Requirements, estimation, service boundaries and trade-off reasoning for AI systems.',
      difficulty: 'advanced',
      estimatedHours: 6,
      prerequisites: ['production-rag', 'agent-architectures', 'cost-performance'],
      tags: ['system-design'],
      topics: [
        'Functional and non-functional requirements',
        'Latency and cost estimation',
        'Service boundaries and state',
        'Failure recovery and scaling',
        'Presenting trade-offs',
      ],
    },
    {
      id: 'system-design-case-studies',
      slug: 'system-design-case-studies',
      phaseId,
      title: 'System Design Case Studies',
      description: 'Twelve end-to-end designs, from a ChatGPT-like service to an AgentCore enterprise platform.',
      difficulty: 'advanced',
      estimatedHours: 30,
      prerequisites: ['system-design-method'],
      tags: ['system-design'],
      topics: [
        'Conversational infrastructure',
        'Enterprise RAG',
        'Voice AI platform',
        'MCP gateway',
        'Multi-tenant AI SaaS',
        'Bedrock AgentCore platform',
      ],
    },
  ],
} satisfies PhaseDefinition
