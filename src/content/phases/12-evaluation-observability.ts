import type { PhaseDefinition } from './types'

const phaseId = 'evaluation-observability'

export default {
  phase: {
    id: phaseId,
    order: 12,
    title: 'Evaluation and Observability',
    summary: 'Measuring models, retrieval and agents, and watching them in production.',
    outcome: 'Build evaluation suites and tracing that catch regressions before users do.',
  },
  modules: [
    {
      id: 'evaluation-foundations',
      slug: 'evaluation-foundations',
      phaseId,
      title: 'Evaluation Foundations',
      description: 'Benchmarks, human evaluation, LLM-as-a-judge and regression testing.',
      difficulty: 'intermediate',
      estimatedHours: 8,
      prerequisites: ['llm-apis', 'model-evaluation'],
      tags: ['evaluation'],
      topics: ['Model evaluation and benchmarking', 'Human evaluation', 'LLM-as-a-judge', 'Synthetic datasets', 'Regression testing'],
    },
    {
      id: 'rag-evaluation',
      slug: 'rag-evaluation',
      phaseId,
      title: 'Retrieval and RAG Evaluation',
      description: 'Precision, recall, MRR, NDCG, faithfulness and relevance.',
      difficulty: 'advanced',
      estimatedHours: 6,
      prerequisites: ['evaluation-foundations', 'rag-fundamentals'],
      tags: ['evaluation', 'rag'],
      topics: ['Precision and recall', 'MRR and NDCG', 'Faithfulness', 'Answer and context relevance', 'Ragas'],
    },
    {
      id: 'agent-evaluation',
      slug: 'agent-evaluation',
      phaseId,
      title: 'Agent Evaluation',
      description: 'Evaluating trajectories, tool use and task success.',
      difficulty: 'advanced',
      estimatedHours: 6,
      prerequisites: ['evaluation-foundations', 'agent-architectures'],
      tags: ['evaluation', 'agents'],
      topics: ['Task success metrics', 'Trajectory evaluation', 'Tool-use correctness', 'Hallucination evaluation', 'DeepEval'],
    },
    {
      id: 'llm-observability',
      slug: 'llm-observability',
      phaseId,
      title: 'LLM Observability',
      description: 'Tracing, token and cost tracking, and production quality monitoring.',
      difficulty: 'intermediate',
      estimatedHours: 6,
      prerequisites: ['evaluation-foundations'],
      tags: ['observability'],
      topics: [
        'Tracing with OpenTelemetry',
        'Langfuse, LangSmith and Arize Phoenix',
        'Token and cost tracking',
        'Production quality monitoring',
      ],
    },
  ],
} satisfies PhaseDefinition
