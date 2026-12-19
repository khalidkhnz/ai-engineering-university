import type { PhaseDefinition } from './types'

const phaseId = 'mcp-a2a'

export default {
  phase: {
    id: phaseId,
    order: 7,
    title: 'MCP, A2A and Agent Interoperability',
    summary: 'The Model Context Protocol and Agent-to-Agent protocol, from the wire format up.',
    outcome: 'Implement MCP servers and clients from scratch and with SDKs, and know when A2A applies.',
  },
  modules: [
    {
      id: 'mcp-protocol',
      slug: 'mcp-protocol',
      phaseId,
      title: 'MCP Architecture and Protocol',
      description: 'Hosts, clients, servers, the lifecycle and JSON-RPC messages.',
      difficulty: 'intermediate',
      estimatedHours: 8,
      prerequisites: ['structured-outputs-tools', 'networking-apis'],
      tags: ['mcp'],
      topics: [
        'MCP architecture',
        'Lifecycle and capability negotiation',
        'Tools, resources and prompts',
        'Transports: stdio and Streamable HTTP',
        'Tool schemas and error handling',
      ],
    },
    {
      id: 'mcp-implementation',
      slug: 'mcp-implementation',
      phaseId,
      title: 'Building MCP Servers and Clients',
      description: 'From raw JSON-RPC to the official SDKs.',
      difficulty: 'intermediate',
      estimatedHours: 10,
      prerequisites: ['mcp-protocol'],
      tags: ['mcp'],
      topics: ['MCP server from scratch', 'MCP client from scratch', 'Official TypeScript and Python SDKs', 'Discovery'],
    },
    {
      id: 'mcp-security-gateways',
      slug: 'mcp-security-gateways',
      phaseId,
      title: 'MCP Security, Auth and Gateways',
      description: 'Authorization, tool poisoning and enterprise MCP gateways.',
      difficulty: 'advanced',
      estimatedHours: 6,
      prerequisites: ['mcp-implementation'],
      tags: ['mcp', 'security'],
      topics: ['Authentication and authorization', 'MCP security risks', 'MCP gateways'],
    },
    {
      id: 'a2a-protocol',
      slug: 'a2a-protocol',
      phaseId,
      title: 'A2A: Agent-to-Agent Protocol',
      description: 'Agent cards, task lifecycle and how A2A complements MCP.',
      difficulty: 'advanced',
      estimatedHours: 6,
      prerequisites: ['mcp-protocol', 'agent-architectures'],
      tags: ['a2a'],
      topics: ['Agent cards and discovery', 'Task lifecycle and state', 'Streaming', 'Delegation and interoperability', 'MCP vs A2A'],
    },
  ],
} satisfies PhaseDefinition
