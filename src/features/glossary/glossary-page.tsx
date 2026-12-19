import { Library } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { RichText } from '@/components/shared/rich-text'
import { Input } from '@/components/ui/input'
import { registry } from '@/content/registry'

export default function GlossaryPage() {
  const [filter, setFilter] = useState('')
  const terms = registry.glossary.filter((g) =>
    `${g.term} ${g.aliases.join(' ')} ${g.definition}`.toLowerCase().includes(filter.toLowerCase()),
  )
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Glossary" description={`${registry.glossary.length} terms, contributed by written modules.`} />
      <Input
        className="mb-6"
        aria-label="Filter glossary"
        placeholder="Filter terms"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {terms.length === 0 ? (
        <EmptyState icon={Library} title="No terms" description="Glossary terms are added with each module." />
      ) : (
        <dl className="divide-y rounded-xl border">
          {terms.map((g) => (
            <div key={g.id} id={g.id} className="scroll-mt-20 p-4 target:bg-brand/5">
              <dt className="font-medium">
                {g.term}
                {g.aliases.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">also: {g.aliases.join(', ')}</span>
                )}
              </dt>
              <dd className="mt-1 text-sm text-muted-foreground">
                <RichText text={g.definition} />
                {g.moduleIds.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {g.moduleIds.map((id) => {
                      const m = registry.getModule(id)
                      return (
                        m && (
                          <Link key={id} to={`/courses/${m.slug}`} className="text-brand hover:underline">
                            {m.title}
                          </Link>
                        )
                      )
                    })}
                  </div>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
