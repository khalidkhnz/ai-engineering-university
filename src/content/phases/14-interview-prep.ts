import type { PhaseDefinition } from './types'

const phaseId = 'interview-prep'

export default {
  phase: {
    id: phaseId,
    order: 14,
    title: 'Interview Preparation',
    summary: 'Practice for AI, LLM, agentic and solutions-architect interviews.',
    outcome: 'Answer conceptual, coding, design and debugging questions clearly under pressure.',
  },
  modules: [
    {
      id: 'interview-strategy',
      slug: 'interview-strategy',
      phaseId,
      title: 'Interview Strategy for AI Roles',
      description: 'What each role is tested on and how to structure answers.',
      difficulty: 'intermediate',
      estimatedHours: 3,
      tags: ['interview'],
      topics: ['Role expectations', 'Structuring answers', 'Handling follow-ups'],
    },
    {
      id: 'coding-interviews',
      slug: 'coding-interviews',
      phaseId,
      title: 'Python and TypeScript Coding Interviews',
      description: 'Implementation questions for AI engineering roles.',
      difficulty: 'intermediate',
      estimatedHours: 10,
      prerequisites: ['python-advanced', 'typescript-node'],
      tags: ['interview'],
      topics: ['Python questions', 'TypeScript questions', 'Implementing ML and agent primitives'],
    },
    {
      id: 'ai-concepts-interviews',
      slug: 'ai-concepts-interviews',
      phaseId,
      title: 'ML, LLM, RAG and Agent Interviews',
      description: 'Concept and scenario questions with follow-ups.',
      difficulty: 'advanced',
      estimatedHours: 10,
      prerequisites: ['agent-architectures', 'production-rag'],
      tags: ['interview'],
      topics: [
        'ML fundamentals',
        'LLM architecture',
        'RAG and agent implementation',
        'MCP implementation',
        'Security and cloud architecture',
      ],
    },
    {
      id: 'design-debugging-interviews',
      slug: 'design-debugging-interviews',
      phaseId,
      title: 'System Design and Production Debugging Interviews',
      description: 'Design rounds and debugging scenarios.',
      difficulty: 'advanced',
      estimatedHours: 10,
      prerequisites: ['system-design-method'],
      tags: ['interview'],
      topics: ['System design rounds', 'Production debugging', 'Performance and cost optimization'],
    },
  ],
} satisfies PhaseDefinition
