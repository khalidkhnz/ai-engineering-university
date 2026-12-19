# Content authoring

Everything a learner sees comes from `src/content`. You never edit UI code to add content.

## Quality bar (non-negotiable)

1. **Research before writing.** Use official docs, papers, specifications and official repositories. Record the sources and the facts you checked in `docs/research/<module-id>.md`, with the date. Never invent APIs, configuration options, benchmark numbers or model specifications.
2. **Mark uncertainty.** Separate stable from experimental (for example, PyTorch marks `enable_gqa` experimental). Separate research results from production practice. Write "the paper reports" for claims you cannot verify yourself.
3. **Run every code sample.** Extract the Python blocks and execute them. Expected outputs printed in comments must be real.
4. **Depth over breadth.** Cover the problem, internals, from-scratch implementation, the framework way, production concerns, common mistakes, an exercise and a knowledge check. Skip headings that do not apply.
5. **Nothing is published until `pnpm check` and `pnpm test:e2e` pass**, including the "every diagram renders" test.

## Folder layout

```text
src/content/
  phases/NN-<phase-id>.ts                 phase + module outlines (roadmap)
  modules/<phase-id>/<module-id>/
    module.ts                             metadata, lessons, exercises (required)
    lessons/<lesson-slug>.mdx             one file per lesson (required)
    assessments.ts                        knowledge checks + module exam
    interviews.ts                         interview questions
    debugging.ts                          debugging challenges
    glossary.ts                           glossary terms
  projects/index.ts                       project briefs
  system-design/index.ts                  system design case studies
```

The folder must be `modules/<phaseId>/<slug>`. Validation enforces it.

## Create a phase

Add `src/content/phases/NN-<id>.ts` exporting `{ phase, modules }` (see `phases/types.ts`). `order` decides its position. Modules listed there are outlines (`topics` only) until authored.

## Create a module

1. Make sure an outline with the same `id` exists in its phase file. The authored module replaces it in place.
2. Create `modules/<phaseId>/<id>/module.ts` exporting a `ModuleInput` with:
   - `version`
   - `status: 'published'`
   - `learningObjectives`
   - `lessons` (each with stable `id`, `slug`, `version`, `objectives`, `keyConcepts`, `resources`)
   - `exercises`, `assessmentIds` and `masteryAssessmentId`
3. Tick it in `TODO.md`.

## Create a lesson

Add `lessons/<slug>.mdx`, with a slug that matches the lesson's `slug` in `module.ts`. The page already renders the title, summary and objectives from metadata, so **start with body text, not an `# H1`**. Use `##` for sections and `###` for subsections; these feed the table of contents.

Available in every MDX file, with no imports needed:

| Syntax                                                                      | Purpose                                                   |
| --------------------------------------------------------------------------- | --------------------------------------------------------- |
| ` ```python ` (any language)                                                | Code, highlighted at build time with a copy button        |
| ` ```mermaid `                                                              | Diagram, lazy-rendered with a source fallback on error    |
| `$x$`, `$$…$$`                                                              | KaTeX maths                                               |
| GFM tables, footnotes, task lists                                           | Comparison tables etc.                                    |
| `<Callout type="note\|tip\|warning\|danger\|insight\|interview" title="…">` | Callouts. `warning` = common mistake, `danger` = security |
| `<Exercise id="…">markdown task list</Exercise>`                            | Practical exercise workspace (id from `module.ts`)        |
| `<KnowledgeCheck id="…" />`                                                 | Inline assessment (id from `assessments.ts`)              |

Keep a blank line between JSX tags and Markdown content. In plain text, escape `{`, `}` and `<` (or put them in code or maths), because MDX treats them as JSX.

### Diagrams

- Prefer several focused diagrams over one dense one. Use `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram` or `erDiagram`.
- Quote labels that contain punctuation: `A["softmax(QKᵀ/√d)"]`.
- Long chains of linked subgraphs get squashed into one unreadable row. Use unlinked subgraphs or split the diagram.
- After adding diagrams, run `pnpm test:e2e -g diagram` and look at the page in both themes.

## Create an assessment

In `assessments.ts`, export `AssessmentInput[]`:

- `kind: 'knowledge-check'` for inline checks, `'module-exam'` for the mastery exam (set `passingScore`, default 0.7).
- Question types: `single` (`correct` = option id), `multiple` (`correct` = option ids; partial credit), `true-false`, and `short-answer` or `scenario`. Free-text types need `criteria` and a `modelAnswer`; learners self-grade against the criteria.
- Every question has a `competency` (`conceptual`, `technical-accuracy`, `implementation`, `architecture`, `security`, `performance`, `communication`) and an `explanation`.
- Bump `version` when you change questions.

## Interview questions, debugging challenges, glossary

Use the schemas in `src/content/schema.ts`: `interviewQuestionSchema`, `debuggingChallengeSchema` and `glossaryTermSchema`. Interview answers and debugging root causes are revealed only after the learner commits an answer.

## Register a project or system design

Edit `projects/index.ts` or `system-design/index.ts`. Keep `status: 'draft'` until the full brief exists.

## Validate

```bash
pnpm validate:content   # schemas, ids, prerequisites, lesson files, answer keys, MDX references, internal links
pnpm check              # everything
pnpm test:e2e           # includes "every diagram in every lesson renders"
```

## Changing content safely

- **Never change a shipped `id`.** Learner progress is keyed by it. Titles and slugs can change.
- After a substantive lesson rewrite, increment the lesson's `version`. Learners who completed it see "Revised since you completed it", and the recommender suggests a re-read.
