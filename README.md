# AI Engineering University

A personal, university-style learning platform for AI engineering. It covers LLM internals, agents, RAG, MCP/A2A, voice AI, AWS Bedrock AgentCore, production engineering, security, evaluation, system design and interview preparation.

The curriculum is built for **engineering competence**, in this order: understand the problem, then the internals, implement from scratch, use frameworks, engineer production systems, design architectures, and defend decisions.

**Status:** the platform is complete. The curriculum is written **module by module**: 1 of 73 modules is published (_The Attention Mechanism_) and the rest are roadmap outlines. [`TODO.md`](TODO.md) tracks what is built and what is pending.

## Features

- **Data-driven curriculum.** 14 phases and 73 modules with prerequisites, validated with Zod at build and test time.
- **Lesson viewer.** Three panels, MDX lessons, build-time Shiki highlighting, KaTeX maths, lazy-loaded Mermaid diagrams, reading progress, bookmarks and notes.
- **Competency-based mastery.** Modules move through _not started → learning → practiced → assessed → mastered_. Practical evidence and graded exams drive this; reading a lesson does not.
- **Assessments.** Single and multiple choice, true/false, short-answer and scenario questions. Written answers are self-graded against explicit criteria, and answers stay hidden until you submit.
- **Practice.** Labs that record implementation evidence, an interview simulator with hints, a reveal step and follow-ups, and debugging challenges.
- **Analytics.** Streak, study time, completion by phase, competency scores and a transparent rule-based recommender.
- **Data stays local.** Everything is stored in IndexedDB (Dexie) behind repository interfaces, with JSON export and import.

## Getting started

Requires **Node ≥ 22.12** (see `.nvmrc`) and pnpm.

```bash
pnpm install
pnpm dev               # http://localhost:5173
```

| Command                 | What it does                                                            |
| ----------------------- | ----------------------------------------------------------------------- |
| `pnpm check`            | typecheck, lint, format check, unit/integration tests, production build |
| `pnpm test`             | Vitest unit and integration tests                                       |
| `pnpm test:e2e`         | Playwright end-to-end tests (builds and serves the app)                 |
| `pnpm validate:content` | validates every phase, module, lesson, assessment and link              |
| `pnpm build`            | production build in `dist/`                                             |

## Documentation

- [Architecture](docs/architecture.md)
- [Content authoring](docs/content-authoring.md)
- [Adding a module, a worked example](docs/adding-modules.md)
- [Architecture decisions](docs/decisions/)
- [Research notes per module](docs/research/)

## Stack

React 19, TypeScript (strict), Vite 8, React Router 8, Tailwind CSS 4, shadcn/ui (Radix), Zustand, Dexie, Zod, MDX 3, Shiki, KaTeX, Mermaid, MiniSearch. Tests use Vitest, Testing Library and Playwright. Linting uses oxlint; formatting uses Prettier.
