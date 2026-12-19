import { useEffect, type ReactNode } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { PageLoader } from '@/components/layout/page-loader'
import { useThemeEffect } from '@/hooks/use-theme-effect'
import { useLearningStore } from '@/stores/learning-store'

/** Waits for saved progress before rendering, so pages never flash empty "fake zero" stats. */
export function Providers({ children }: { children: ReactNode }) {
  useThemeEffect()
  const hydrated = useLearningStore((s) => s.hydrated)
  const hydrate = useLearningStore((s) => s.hydrate)
  useEffect(() => {
    void hydrate()
  }, [hydrate])
  return (
    <TooltipProvider>
      {hydrated ? (
        children
      ) : (
        <div className="p-10">
          <PageLoader label="Loading your progress…" />
        </div>
      )}
    </TooltipProvider>
  )
}
