import path from 'node:path'
import mdx from '@mdx-js/rollup'
import rehypeShiki from '@shikijs/rehype'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import rehypeKatex from 'rehype-katex'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { defineConfig, type Plugin } from 'vite'
import { rehypeMermaid } from './build/rehype-mermaid.ts'

// MDX source is also imported with `?raw` for full-text search. @mdx-js/rollup
// strips queries before filtering, so it would compile those too; skip them here.
function mdxPlugin(): Plugin {
  const plugin = mdx({
    providerImportSource: '@mdx-js/react',
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [
      rehypeMermaid,
      rehypeSlug,
      rehypeKatex,
      [rehypeShiki, { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false }],
    ],
  })
  return {
    ...plugin,
    enforce: 'pre',
    async transform(code, id) {
      if (id.includes('?raw')) return null
      // @mdx-js/rollup is typed with Rollup's source-map types; Rolldown's differ only nominally.
      return ((await plugin.transform.call(this, code, id)) ?? null) as never
    },
  }
}

export default defineConfig({
  plugins: [mdxPlugin(), react({ include: /\.(mdx|tsx?|jsx?)$/ }), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
})
