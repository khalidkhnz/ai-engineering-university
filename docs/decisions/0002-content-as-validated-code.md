# 0002: Curriculum as typed, validated files discovered by glob

**Status:** accepted, 2026-12-19

**Context.** The curriculum will grow to more than 70 modules written over months. Adding content must not require UI changes, and broken content must fail loudly.

**Decision.**

- Module metadata, assessments, interview questions and other content live in TypeScript files typed with `satisfies` against Zod input types. Lesson bodies are MDX.
- `import.meta.glob` discovers files by folder convention, and the pure `buildCurriculum()` validates everything, including cross-references.
- Planned modules exist as outlines in phase files, so the roadmap is complete from day one without pretending content exists.

**Consequences.**

- Adding a module is a folder plus a status flip in TODO.md, with no registry or UI edits.
- Content errors fail `pnpm validate:content`, the unit tests and app boot. They never fail silently at runtime.
- Questions and answers ship in the JS bundle. They are hidden in the UI until submission, but they are not secret. That is acceptable for a personal platform.
