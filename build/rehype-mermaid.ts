import type { Element, ElementContent, Root } from 'hast'
import { visit } from 'unist-util-visit'

// Turns ```mermaid fences into <Mermaid chart="..." /> before Shiki sees them,
// so authors write plain Markdown fences and diagrams render lazily at runtime.
export function rehypeMermaid() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'pre' || !parent || index === undefined) return
      const code = node.children[0]
      if (!code || code.type !== 'element' || code.tagName !== 'code') return
      const classes = code.properties?.className
      if (!Array.isArray(classes) || !classes.includes('language-mermaid')) return
      const text = code.children
        .map((c: ElementContent) => (c.type === 'text' ? c.value : ''))
        .join('')
        .trim()
      const replacement = {
        type: 'mdxJsxFlowElement',
        name: 'Mermaid',
        attributes: [{ type: 'mdxJsxAttribute', name: 'chart', value: text }],
        children: [],
      }
      parent.children[index] = replacement as unknown as ElementContent
    })
  }
}
