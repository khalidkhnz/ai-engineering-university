import { AlertTriangle, Menu, X } from 'lucide-react'
import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { HeaderSearch } from '@/components/navigation/header-search'
import { SidebarNav } from '@/components/navigation/sidebar-nav'
import { ThemeToggle } from '@/components/navigation/theme-toggle'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useLearningStore } from '@/stores/learning-store'
import { useNavigationStore } from '@/stores/navigation-store'
import { PageLoader } from './page-loader'

export function AppShell() {
  const open = useNavigationStore((s) => s.mobileNavOpen)
  const setOpen = useNavigationStore((s) => s.setMobileNavOpen)
  const error = useLearningStore((s) => s.error)
  const dismissError = useLearningStore((s) => s.dismissError)

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-background focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r bg-sidebar lg:block">
        <SidebarNav />
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main sections of the platform</SheetDescription>
          <SidebarNav onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu />
          </Button>
          <HeaderSearch />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>
        {error && (
          <div role="alert" className="flex items-start gap-3 border-b border-destructive/30 bg-destructive/10 px-6 py-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
            <p className="flex-1">Saving failed: {error}. Your latest change may not persist after reload.</p>
            <Button variant="ghost" size="icon-xs" onClick={dismissError} aria-label="Dismiss">
              <X />
            </Button>
          </div>
        )}
        <main id="main" className="px-4 py-8 sm:px-6 lg:px-10">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <ScrollRestoration />
    </div>
  )
}
