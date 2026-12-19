import type { MDXComponents } from 'mdx/types'
import 'katex/dist/katex.min.css'
import { Callout } from './callout'
import { CodeBlock } from './code-block'
import { ExerciseBlock } from './exercise'
import { KnowledgeCheck } from './knowledge-check'
import { Mermaid } from './mermaid'

/** Every component an MDX lesson may use. Keep docs/content-authoring.md in sync. */
export const mdxComponents: MDXComponents = {
  pre: CodeBlock,
  a: ({ href, ...props }) =>
    href?.startsWith('http') ? <a href={href} target="_blank" rel="noreferrer" {...props} /> : <a href={href} {...props} />,
  Callout,
  Mermaid,
  Exercise: ExerciseBlock,
  KnowledgeCheck,
}
