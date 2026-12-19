# Adding a module: worked example

This walks through how `attention-mechanism` was added. Repeat the same steps for every module.

## 1. Research and record sources

Create `docs/research/attention-mechanism.md` listing the primary sources (papers, official docs) and every fact the lessons rely on, with the date checked. Anything you could not verify goes under "Unverified, so not used".

## 2. Confirm the outline

`src/content/phases/03-transformers-llms.ts` already contains:

```ts
{
  id: 'attention-mechanism', slug: 'attention-mechanism', phaseId: 'transformers-llms',
  title: 'The Attention Mechanism', difficulty: 'intermediate', estimatedHours: 10,
  prerequisites: ['linear-algebra', 'probability-statistics', 'neural-networks'],
  topics: ['Attention', 'Self-attention', 'Multi-head attention'], /* … */
}
```

## 3. Create the module folder

```text
src/content/modules/transformers-llms/attention-mechanism/
  module.ts
  lessons/why-attention.mdx
  lessons/scaled-dot-product-attention.mdx
  lessons/self-attention-and-masking.mdx
  lessons/multi-head-attention.mdx
  lessons/attention-at-scale.mdx
  assessments.ts
  interviews.ts
  debugging.ts
  glossary.ts
```

## 4. Write `module.ts`

```ts
import type { ModuleInput } from '@/content/schema'

export default {
  id: 'attention-mechanism', // must match the outline id
  slug: 'attention-mechanism',
  phaseId: 'transformers-llms', // must match the parent folder
  title: 'The Attention Mechanism',
  version: 1,
  status: 'published',
  learningObjectives: ['…'],
  lessons: [
    {
      id: 'attn-why-attention', // stable forever: progress is keyed by it
      slug: 'why-attention', // must match lessons/why-attention.mdx
      title: 'Why Attention Exists',
      summary: '…',
      estimatedMinutes: 30,
      version: 1,
      objectives: ['…'],
      keyConcepts: ['…'],
      resources: [{ title: 'Bahdanau et al. (2014)', url: 'https://arxiv.org/abs/1409.0473', kind: 'paper' }],
    },
    // …
  ],
  exercises: [
    {
      id: 'attn-ex-numpy-sdpa',
      lessonId: 'attn-scaled-dot-product',
      title: '…',
      summary: '…',
      difficulty: 'beginner',
      competencies: ['implementation', 'technical-accuracy'],
    },
  ],
  assessmentIds: ['attn-check-sdpa', 'attn-check-masking', 'attn-exam'],
  masteryAssessmentId: 'attn-exam',
  // …remaining fields mirror the outline
} satisfies ModuleInput
```

## 5. Write the lessons

Reference exercises and checks from MDX:

```mdx
<Exercise id="attn-ex-numpy-sdpa">

1. Build a batched attention function…

</Exercise>

<KnowledgeCheck id="attn-check-sdpa" />
```

## 6. Assessments, interviews, debugging, glossary

See `assessments.ts`, `interviews.ts`, `debugging.ts` and `glossary.ts` in the module folder for complete examples of every question type.

## 7. Verify

````bash
pnpm validate:content
# execute the code samples (extract ```python blocks and run them in a venv with numpy/torch)
pnpm check
pnpm test:e2e
````

Then open the lessons in both light and dark themes, and on a narrow window.

## 8. Track it

Tick the module in `TODO.md` with a one-line summary (lesson, exercise and question counts) and the date. Commit content, research notes and TODO together.

Nothing else changes. The roadmap, course pages, dashboard, search, labs, assessments, interview prep, debugging and glossary all pick the module up from the registry.
