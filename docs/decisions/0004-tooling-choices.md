# 0004: Tooling deviations from the original brief

**Status:** accepted, 2026-12-19

- **oxlint instead of ESLint.** The current Vite React template scaffolds oxlint, which is much faster and covers the React hooks rules. ESLint can be added if a needed rule is missing.
- **TypeScript 7 (native compiler).** Scaffolded by the current template.
- **Node ≥ 22.12.** Vitest 5 and jsdom 31 do not run on Node 20, which reached end of life in April 2026.
- **No TanStack Query yet.** There is no server data; add it with the backend.
- **No React Flow yet.** The roadmap's dependency view uses Mermaid. React Flow will be added only if interactive graph exploration proves worth its weight.
- **MiniSearch for search.** It is a small client-side full-text index with prefix and fuzzy matching, built lazily on the search page.
