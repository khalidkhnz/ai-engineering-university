import { Fragment } from 'react'

/**
 * Renders plain content strings with `inline code` and blank-line paragraphs.
 * Content data (questions, answers) is plain text, not MDX, so it stays validatable.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n{2,}/)
  return (
    <div className={className}>
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line [&:not(:first-child)]:mt-2">
          {p.split(/(`[^`]+`)/g).map((part, j) =>
            part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
              <code key={j} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
                {part.slice(1, -1)}
              </code>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </p>
      ))}
    </div>
  )
}
