# TODO

The single place that tracks what is built and what is pending. Update it in the same commit as the change.

**Status key:** `[x]` = written, validated and published · `[ ]` = roadmap outline only (topics, no lessons)

## Curriculum progress

**1 / 73 modules written.** Modules are written one at a time, researched against official documentation and papers. See [docs/content-authoring.md](docs/content-authoring.md) for the quality bar.

### Suggested next modules

This is a suggestion; the choice is yours. Continuing the transformer arc keeps momentum, and the Phase 1 to 2 prerequisites can come later.

1. `transformer-architecture`: builds directly on attention (positional encodings in depth, residuals, LayerNorm, the GPT block).
2. `llm-inference`: the KV cache and sampling, picking up where attention lesson 5 stops.
3. `nlp-tokenization`: completes the Phase 3 inputs.

### Phase 1: Programming and Engineering Foundations

- [ ] `python-core`: Python Core (~12h)
- [ ] `python-advanced`: Advanced and Concurrent Python (~14h)
- [ ] `typescript-node`: TypeScript and Node.js Internals (~12h)
- [ ] `linear-algebra`: Linear Algebra for ML (~10h)
- [ ] `calculus-optimization`: Calculus and Optimization (~8h)
- [ ] `probability-statistics`: Probability and Statistics (~8h)
- [ ] `networking-apis`: Networking, HTTP and APIs (~6h)
- [ ] `data-systems`: Databases, Caching and Queues (~8h)
- [ ] `dev-tooling`: Git, Linux and Docker (~6h)
- [ ] `distributed-systems-basics`: Distributed Systems Fundamentals (~8h)

### Phase 2: Machine Learning and Deep Learning

- [ ] `ml-fundamentals`: Machine Learning Fundamentals (~10h)
- [ ] `data-features`: Data Preprocessing and Feature Engineering (~6h)
- [ ] `model-evaluation`: Model Training and Evaluation (~6h)
- [ ] `neural-networks`: Neural Networks and Backpropagation (~12h)
- [ ] `pytorch`: PyTorch and GPU Fundamentals (~10h)

### Phase 3: Transformers and LLM Fundamentals

- [ ] `nlp-tokenization`: Tokenization and Embeddings (~6h)
- [x] `attention-mechanism`: The Attention Mechanism (~10h). **v1 published 2026-12-19**: 5 lessons, 4 exercises, 2 knowledge checks, exam, 6 interview questions, 3 debugging challenges, 18 glossary terms
- [ ] `transformer-architecture`: Transformer Architecture (~12h)
- [ ] `pretraining-alignment`: Pretraining, Fine-tuning and Alignment (~10h)
- [ ] `llm-inference`: LLM Inference and Sampling (~10h)
- [ ] `research-literacy`: Reading Papers, Model Cards and Benchmarks (~4h)

### Phase 4: LLM Application Engineering

- [ ] `llm-apis`: LLM Provider APIs (~8h)
- [ ] `prompt-context-engineering`: Prompt and Context Engineering (~6h)
- [ ] `structured-outputs-tools`: Structured Outputs and Tool Calling (~6h)
- [ ] `streaming-multimodal`: Streaming and Multimodal Inputs (~5h)
- [ ] `model-routing-caching`: Model Selection, Routing and Caching (~6h)

### Phase 5: AI Agent Engineering

- [ ] `agent-fundamentals`: Agent Fundamentals (~8h)
- [ ] `agents-from-scratch`: Building Agents from Scratch (~16h)
- [ ] `agent-architectures`: Agent Architectures and Multi-Agent Systems (~12h)
- [ ] `durable-agents`: Long-Running and Durable Agents (~8h)
- [ ] `agent-sandboxing`: Agent Sandboxing and Permissions (~6h)
- [ ] `agent-frameworks`: Agent Frameworks (~12h)

### Phase 6: RAG and Enterprise Knowledge Systems

- [ ] `embeddings-vector-search`: Embeddings and Vector Search (~8h)
- [ ] `rag-fundamentals`: RAG Fundamentals (~8h)
- [ ] `advanced-retrieval`: Advanced Retrieval (~10h)
- [ ] `advanced-rag-patterns`: Advanced RAG Patterns (~8h)
- [ ] `vector-platforms`: Vector Database Platforms (~6h)
- [ ] `production-rag`: Production RAG (~12h)

### Phase 7: MCP, A2A and Agent Interoperability

- [ ] `mcp-protocol`: MCP Architecture and Protocol (~8h)
- [ ] `mcp-implementation`: Building MCP Servers and Clients (~10h)
- [ ] `mcp-security-gateways`: MCP Security, Auth and Gateways (~6h)
- [ ] `a2a-protocol`: A2A: Agent-to-Agent Protocol (~6h)

### Phase 8: Voice AI and Real-Time Conversational Systems

- [ ] `audio-fundamentals`: Audio Fundamentals (~6h)
- [ ] `speech-technologies`: Speech Technologies (~8h)
- [ ] `realtime-transport`: Real-Time Transport: WebRTC and WebSockets (~8h)
- [ ] `voice-agent-orchestration`: Voice Agent Orchestration (~10h)
- [ ] `voice-platforms`: Voice AI Platforms (~10h)
- [ ] `production-voice-agents`: Production Voice Agents (~10h)

### Phase 9: Cloud AI and AWS AI Engineering

- [ ] `aws-foundations`: AWS Foundations (~10h)
- [ ] `aws-data-events`: AWS Data, Events and Orchestration (~8h)
- [ ] `amazon-bedrock`: Amazon Bedrock (~8h)
- [ ] `bedrock-agentcore`: Amazon Bedrock AgentCore (~14h)
- [ ] `multi-cloud-ai`: Other Cloud AI Platforms (~6h)

### Phase 10: AI Production Engineering

- [ ] `model-serving`: Model Serving and Inference Infrastructure (~10h)
- [ ] `ai-gateways-reliability`: Model Gateways and Reliability (~8h)
- [ ] `async-execution`: Queues, Workers and Distributed Execution (~6h)
- [ ] `polyglot-ai-services`: Python and TypeScript Interoperability (~6h)
- [ ] `deployment-cicd`: Deployment, CI/CD and Monitoring (~6h)
- [ ] `cost-performance`: Performance and Cost Engineering (~8h)

### Phase 11: AI Security and Responsible AI

- [ ] `llm-threats`: LLM Threat Landscape (~8h)
- [ ] `agent-security`: Agent and Tool Security (~6h)
- [ ] `data-security-privacy`: Data Security and Privacy (~6h)
- [ ] `model-supply-chain`: Model and Supply-Chain Security (~4h)
- [ ] `governance-red-teaming`: AI Governance and Red Teaming (~4h)

### Phase 12: Evaluation and Observability

- [ ] `evaluation-foundations`: Evaluation Foundations (~8h)
- [ ] `rag-evaluation`: Retrieval and RAG Evaluation (~6h)
- [ ] `agent-evaluation`: Agent Evaluation (~6h)
- [ ] `llm-observability`: LLM Observability (~6h)

### Phase 13: Advanced AI System Design

- [ ] `system-design-method`: The AI System Design Method (~6h)
- [ ] `system-design-case-studies`: System Design Case Studies (~30h)

### Phase 14: Interview Preparation

- [ ] `interview-strategy`: Interview Strategy for AI Roles (~3h)
- [ ] `coding-interviews`: Python and TypeScript Coding Interviews (~10h)
- [ ] `ai-concepts-interviews`: ML, LLM, RAG and Agent Interviews (~10h)
- [ ] `design-debugging-interviews`: System Design and Production Debugging Interviews (~10h)

## Projects (12): all outlines

- [ ] Full briefs for the 12 projects (`src/content/projects/index.ts`). Each needs requirements, architecture, stages, database and API design, security, testing, deployment, evaluation, cost and an interview discussion. Write each when its phases have content.
- [ ] Project detail page and project progress tracking (status, repo link, self-evaluation). Not built yet: projects have no detail route.

## System design case studies (12): all outlines

- [ ] Full designs (`src/content/system-design/index.ts`), plus a detail page and a "design it yourself first" practice flow.

## Platform backlog

- [ ] **"I already know this" override** for prerequisite modules. Prerequisites are advisory today. Most of Phase 1 is not written, so most modules show as locked.
- [ ] Spaced-repetition revision queue, built from wrong answers and old attempts.
- [ ] Glossary term tooltips inside lessons.
- [ ] Interactive React Flow roadmap. The Mermaid dependency graph exists; add React Flow only if it adds clear value.
- [x] Deployed on Vercel (project `ai-engineering-university`, git-connected: pushing `main` deploys production) at https://learn.khalidkhnz.in.
- [ ] CI: a GitHub Actions workflow running `pnpm check` and the Playwright tests.
- [ ] Backend sync (Node/PostgreSQL/auth): swap the implementation behind `src/repositories/interfaces`.

## Known issues

- **Node ≥ 22.12 required.** Vitest 5 and jsdom 31 do not run on Node 20 (`.nvmrc` pins 24).
- The main JS chunk is about 200 kB gzipped. Mermaid, KaTeX output and lessons are already split out; audit the remainder before it grows.
- `use-headings.ts` triggers an oxlint `set-state-in-effect` warning. It reads the rendered DOM, which is a legitimate effect.
- Writes are optimistic. A **full page reload within a few milliseconds** of a click can abort the IndexedDB write. In-app navigation is unaffected.
