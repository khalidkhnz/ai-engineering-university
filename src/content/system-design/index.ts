import type { z } from 'zod'
import type { systemDesignSchema } from '../schema'

type SystemDesignInput = z.input<typeof systemDesignSchema>

// Outlines only. Each full design covers requirements, diagrams, data flow, APIs,
// schemas, security, failure recovery, scaling, cost and latency estimates.
const designs: SystemDesignInput[] = [
  {
    id: 'chatgpt-infrastructure',
    order: 1,
    status: 'draft',
    title: 'ChatGPT-like Conversational Infrastructure',
    prompt: 'Design a consumer chat service with streaming, conversation history, file uploads and tens of millions of users.',
    focus: ['Streaming', 'Conversation storage', 'Inference capacity'],
  },
  {
    id: 'enterprise-rag',
    order: 2,
    status: 'draft',
    title: 'Enterprise RAG Platform',
    prompt: 'Design permission-aware search and Q&A across an enterprise’s document systems.',
    focus: ['Ingestion', 'ACLs', 'Retrieval quality'],
  },
  {
    id: 'customer-support',
    order: 3,
    status: 'draft',
    title: 'AI Customer Support System',
    prompt: 'Design an AI support agent that resolves tickets and escalates to humans.',
    focus: ['Handoff', 'Grounding', 'Analytics'],
  },
  {
    id: 'database-agent',
    order: 4,
    status: 'draft',
    title: 'Autonomous Database Agent',
    prompt: 'Design an agent that answers business questions against production databases safely.',
    focus: ['Query safety', 'Schema grounding', 'Cost control'],
  },
  {
    id: 'voice-ai-platform',
    order: 5,
    status: 'draft',
    title: 'Real-Time Voice AI Platform',
    prompt: 'Design a platform running thousands of concurrent phone conversations with sub-second response.',
    focus: ['Latency budget', 'Media servers', 'Telephony'],
  },
  {
    id: 'coding-assistant',
    order: 6,
    status: 'draft',
    title: 'AI Coding Assistant',
    prompt: 'Design an IDE assistant with completions, chat over the repo and agentic edits.',
    focus: ['Context retrieval', 'Latency', 'Sandboxing'],
  },
  {
    id: 'multi-agent-research',
    order: 7,
    status: 'draft',
    title: 'Multi-Agent Research Platform',
    prompt: 'Design a platform that runs research tasks with many cooperating agents.',
    focus: ['Orchestration', 'Shared state', 'Cost'],
  },
  {
    id: 'mcp-gateway',
    order: 8,
    status: 'draft',
    title: 'Enterprise MCP Gateway',
    prompt: 'Design a gateway that exposes internal tools to agents over MCP with auth, policy and audit.',
    focus: ['AuthN/Z', 'Policy', 'Audit'],
  },
  {
    id: 'workflow-automation',
    order: 9,
    status: 'draft',
    title: 'AI Workflow Automation Platform',
    prompt: 'Design a platform for building and running AI-powered business workflows.',
    focus: ['Durable execution', 'Integrations', 'Human-in-the-loop'],
  },
  {
    id: 'agent-sandboxing',
    order: 10,
    status: 'draft',
    title: 'Agent Sandboxing Platform',
    prompt: 'Design isolated execution environments for untrusted agent-generated code.',
    focus: ['Isolation', 'Resource limits', 'Egress control'],
  },
  {
    id: 'multi-tenant-saas',
    order: 11,
    status: 'draft',
    title: 'Multi-Tenant AI SaaS',
    prompt: 'Design the shared backbone of a multi-tenant AI product.',
    focus: ['Isolation', 'Metering', 'Noisy neighbours'],
  },
  {
    id: 'agentcore-enterprise',
    order: 12,
    status: 'draft',
    title: 'Enterprise AI Platform on Bedrock AgentCore',
    prompt: 'Design an enterprise agent platform built on Amazon Bedrock AgentCore.',
    focus: ['Runtime', 'Identity', 'Gateway', 'Observability'],
  },
]

export default designs
