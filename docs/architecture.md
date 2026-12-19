# Architecture

## Layers

```mermaid
flowchart TD
  C["content/: phases, modules, MDX lessons, assessments (data)"] --> R["content/registry.ts: glob discovery + Zod validation"]
  R --> S["services/: pure functions for scoring, mastery, overview, recommendations, search"]
  P["repositories/: interfaces + Dexie implementation"] --> ST["stores/learning-store.ts: Zustand in-memory state + actions"]
  ST --> S
  S --> H["hooks/: useOverview, useRecommendations"]
  R --> F["features/*: pages and feature components"]
  H --> F
  F --> UI["components/: ui (shadcn), shared, layout, mdx"]
```

| Folder                | Responsibility                                                                    | May import                      |
| --------------------- | --------------------------------------------------------------------------------- | ------------------------------- |
| `src/content`         | Curriculum data and its schemas. No React.                                        | `zod` only                      |
| `src/repositories`    | Persistence contracts (`interfaces/`) and the IndexedDB implementation (`local/`) | `types`                         |
| `src/services`        | Pure business logic: scoring, mastery, overview, recommendations, search          | `content` types, `types`        |
| `src/stores`          | Zustand stores. `learning-store` is the only writer to repositories               | `repositories`, `services`      |
| `src/hooks`           | Derive memoised views from stores and services                                    | `stores`, `services`, `content` |
| `src/features/<area>` | Route pages and the components specific to them                                   | everything above                |
| `src/components`      | Reusable UI: `ui` (shadcn), `shared`, `layout`, `navigation`, `mdx`               | `stores`, `services`            |
| `src/app`             | Router, providers, nav config                                                     | everything                      |

## Key flows

**Curriculum discovery.** `registry.ts` uses `import.meta.glob` to discover:

- `phases/*.ts`
- `modules/<phase>/<module>/module.ts`
- `assessments.ts`, `interviews.ts`, `debugging.ts`, `glossary.ts`
- `lessons/*.mdx`

It passes them to the pure `buildCurriculum()`. That function validates the schema, ids, prerequisites (including cycles), lesson files, answer keys and cross-references, and throws one `CurriculumValidationError` that lists every problem. Metadata is eager. Lesson bodies are lazy chunks (`registry.loadLesson`), and raw sources are loaded only for full-text search.

**Outline vs authored modules.** Every module appears in its phase file as an _outline_ (topics only). When a module folder with `module.ts` exists, it replaces the outline in place. The UI never needs to know which modules exist.

**Learner state.**

1. On boot, `Providers` hydrates the Zustand learning store from repositories, and pages render only after hydration, so no fake zeros are ever shown.
2. Actions update state optimistically, then persist. A failed write sets `error`, which the app shell shows as a banner.
3. All derived numbers come from `buildOverview(registry, state)`: completion, streak, competencies, mastery.

**Mastery.** `services/progress/mastery.ts` holds the rules and their thresholds in one place (`MASTERY_RULES`), and they are shown to the learner verbatim. Only fully self-graded attempts count.

**MDX pipeline.** Each step runs at build time, in order:

1. `remark-gfm` and `remark-math`.
2. `rehypeMermaid` (local, `build/rehype-mermaid.ts`) turns ` ```mermaid ` fences into `<Mermaid>`.
3. `rehype-slug` adds heading ids for the table of contents.
4. `rehype-katex` renders maths.
5. `@shikijs/rehype` highlights code with dual light/dark themes.

At runtime only Mermaid executes, lazily per diagram, with a source fallback if rendering fails.

## Persistence and backward compatibility

- Progress is keyed by **stable ids** (`lessonId`, `exerciseId`, `assessmentId`). Never rename an id that has shipped. Titles, slugs and file names may change.
- Lessons carry a `version`. The learner's completion stores the version they completed, and the UI flags lessons revised since then.
- The Dexie schema is versioned. Add a new `db.version(n)` block for changes and never edit an old one.
- Backups use a Zod-validated JSON format (`learnerBackupSchema`, `schemaVersion: 1`).
- Replacing IndexedDB with a backend means implementing `Repositories` (`src/repositories/interfaces`) and swapping it in `getRepositories()`.

## Performance

- Every route is `React.lazy`.
- Every lesson is its own chunk.
- Mermaid (~1 MB) loads only when a diagram mounts.
- Shiki and KaTeX run at build time; only KaTeX CSS ships.
- The search index is built on demand on the search page.
