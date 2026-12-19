import { useEffect, useId, useState } from 'react'
import { usePreferencesStore } from '@/stores/preferences-store'

interface MermaidProps {
  chart: string
  caption?: string
}

type RenderState = { kind: 'loading' } | { kind: 'ok'; svg: string } | { kind: 'error'; message: string }

const isDark = () => document.documentElement.classList.contains('dark')

/** Mermaid is ~1 MB, so it is imported only when a diagram is on screen. */
export function Mermaid({ chart, caption }: MermaidProps) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const theme = usePreferencesStore((s) => s.theme)
  const [state, setState] = useState<RenderState>({ kind: 'loading' })

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const { default: mermaid } = await import('mermaid')
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark() ? 'dark' : 'neutral',
          fontFamily: 'Geist Variable, ui-sans-serif, system-ui',
          flowchart: { curve: 'basis' },
        })
        const { svg } = await mermaid.render(id, chart)
        if (!cancelled) setState({ kind: 'ok', svg })
      } catch (e) {
        if (!cancelled) setState({ kind: 'error', message: e instanceof Error ? e.message : String(e) })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [chart, id, theme])

  return (
    <figure className="not-prose my-6" data-testid="mermaid-diagram" data-state={state.kind}>
      <div className="overflow-x-auto rounded-xl border bg-card p-4">
        {state.kind === 'loading' && <div className="h-40 animate-pulse rounded-lg bg-muted" aria-label="Loading diagram" />}
        {state.kind === 'ok' && (
          // Mermaid output is generated from repository content with securityLevel 'strict'.
          <div className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: state.svg }} />
        )}
        {state.kind === 'error' && (
          <div role="alert">
            <p className="text-sm font-medium text-destructive">Diagram failed to render; showing its source instead.</p>
            <p className="mt-1 text-xs text-muted-foreground">{state.message}</p>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-muted p-3 text-xs">{chart}</pre>
          </div>
        )}
      </div>
      {caption && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}
