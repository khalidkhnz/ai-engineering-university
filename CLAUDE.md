# AI Engineering University: agent notes

- Read `docs/architecture.md` and `docs/content-authoring.md` before changing anything. `TODO.md` is the source of truth for which modules are written.
- Content is written **one module at a time**. Research official docs and papers first and record the checks in `docs/research/<module-id>.md`. Never write APIs, specs or numbers from memory. Run every code sample.
- Adding content must not require UI changes. If it seems to, fix the registry or schema instead.
- Never rename a shipped content id (progress is keyed by it). Bump a lesson's `version` after a substantive rewrite.
- Node ≥ 22.12 (`.nvmrc`). Before committing, run `pnpm check` and `pnpm test:e2e`.
