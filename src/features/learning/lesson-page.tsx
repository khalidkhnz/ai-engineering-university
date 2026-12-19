import { MDXProvider } from '@mdx-js/react'
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock, ListTree, PanelLeft, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { PageLoader } from '@/components/layout/page-loader'
import { mdxComponents } from '@/components/mdx/mdx-components'
import { NotFound } from '@/components/shared/not-found'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { registry } from '@/content/registry'
import { useStudyTimer } from '@/hooks/use-study-timer'
import { useLearningStore } from '@/stores/learning-store'
import { LessonAside } from './components/lesson-aside'
import { LessonNotes } from './components/lesson-notes'
import { LessonSidebar } from './components/lesson-sidebar'
import { useHeadings } from './hooks/use-headings'
import { useLessonContent } from './hooks/use-lesson-content'
import { useReadProgress } from './hooks/use-read-progress'

export default function LessonPage() {
  const { moduleSlug = '', lessonSlug = '' } = useParams()
  const lesson = registry.getLessonBySlug(moduleSlug, lessonSlug)
  const module = registry.getModuleBySlug(moduleSlug)
  if (!lesson || !module) return <NotFound what="lesson" />
  return <LessonView key={lesson.id} lessonId={lesson.id} />
}

function LessonView({ lessonId }: { lessonId: string }) {
  const lesson = registry.getLesson(lessonId)!
  const module = registry.getModule(lesson.moduleId)!
  const phase = registry.getPhase(module.phaseId)
  const { previous, next } = registry.adjacentLessons(lesson.id)
  const content = useLessonContent(lesson)
  const article = useRef<HTMLElement>(null)
  const [navOpen, setNavOpen] = useState(false)
  const [tocOpen, setTocOpen] = useState(false)

  const progress = useLearningStore((s) => s.lessons[lesson.id])
  const bookmarked = useLearningStore((s) => !!s.bookmarks[lesson.id])
  const visitLesson = useLearningStore((s) => s.visitLesson)
  const setReadProgress = useLearningStore((s) => s.setReadProgress)
  const setLessonCompleted = useLearningStore((s) => s.setLessonCompleted)
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark)

  useEffect(() => {
    void visitLesson(lesson)
  }, [lesson, visitLesson])
  useStudyTimer(lesson.id)

  const contentKey = content.status === 'ready' ? content.Content : null
  const { headings, activeId } = useHeadings(article, contentKey)
  const onProgress = useCallback((r: number) => void setReadProgress(lesson.id, r), [lesson.id, setReadProgress])
  const readRatio = useReadProgress(article, contentKey, onProgress)

  useEffect(() => {
    document.title = `${lesson.title} · AI Engineering University`
  }, [lesson.title])

  const completed = progress?.status === 'completed'
  const revised = completed && progress && lesson.version > progress.contentVersion

  return (
    <div className="mx-auto max-w-[96rem]">
      <div className="fixed inset-x-0 top-0 z-40 h-0.5 bg-transparent lg:left-60" aria-hidden>
        <div className="h-full bg-brand transition-[width]" style={{ width: `${Math.round(readRatio * 100)}%` }} />
      </div>

      <div className="mb-4 flex gap-2 xl:hidden">
        <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setNavOpen(true)}>
          <PanelLeft /> Lessons
        </Button>
        <Button variant="outline" size="sm" onClick={() => setTocOpen(true)}>
          <ListTree /> On this page
        </Button>
      </div>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-80 overflow-y-auto p-5">
          <SheetTitle className="sr-only">Lessons</SheetTitle>
          <SheetDescription className="sr-only">Lessons in this module</SheetDescription>
          <LessonSidebar module={module} currentLessonId={lesson.id} onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>
      <Sheet open={tocOpen} onOpenChange={setTocOpen}>
        <SheetContent side="right" className="w-80 overflow-y-auto p-5">
          <SheetTitle className="sr-only">Lesson details</SheetTitle>
          <SheetDescription className="sr-only">Table of contents, objectives and resources</SheetDescription>
          <LessonAside lesson={lesson} module={module} headings={headings} activeId={activeId} onNavigate={() => setTocOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_16rem]">
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2">
            <LessonSidebar module={module} currentLessonId={lesson.id} />
          </div>
        </aside>

        <div className="min-w-0">
          <header className="mb-8 space-y-3">
            <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
              {phase && <span>Phase {phase.order} · </span>}
              <Link to={`/courses/${module.slug}`} className="hover:underline">
                {module.title}
              </Link>
              <span>
                {' '}
                · Lesson {lesson.index + 1} of {module.lessons.length}
              </span>
            </nav>
            <h1 className="text-3xl font-semibold tracking-tight text-balance">{lesson.title}</h1>
            <p className="text-lg text-muted-foreground">{lesson.summary}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> {lesson.estimatedMinutes} min
              </span>
              <span>Version {lesson.version}</span>
              {completed && (
                <span className="inline-flex items-center gap-1 text-success">
                  <CheckCircle2 className="size-3" /> Completed
                </span>
              )}
              {revised && (
                <span className="inline-flex items-center gap-1 text-warning">
                  <RefreshCw className="size-3" /> Revised since you completed it
                </span>
              )}
            </div>
          </header>

          <article ref={article} className="lesson-prose prose max-w-[72ch] dark:prose-invert" data-testid="lesson-content">
            {content.status === 'loading' && <PageLoader label="Loading lesson…" />}
            {content.status === 'error' && (
              <p role="alert" className="text-destructive">
                This lesson failed to load: {content.message}
              </p>
            )}
            {content.status === 'ready' && (
              <MDXProvider components={mdxComponents}>
                <content.Content />
              </MDXProvider>
            )}
          </article>

          <div className="mt-12 max-w-[72ch] space-y-8">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4">
              <Button
                variant={completed ? 'outline' : 'default'}
                onClick={() => void setLessonCompleted(lesson, !completed)}
                data-testid="mark-complete"
                aria-pressed={completed}
              >
                <CheckCircle2 /> {completed ? 'Completed. Mark as not done' : 'Mark lesson complete'}
              </Button>
              <Button
                variant="outline"
                onClick={() => void toggleBookmark(lesson.id)}
                aria-pressed={bookmarked}
                data-testid="bookmark-toggle"
              >
                {bookmarked ? <BookmarkCheck /> : <Bookmark />} {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              <span className="text-xs text-muted-foreground">Completing a lesson is not mastery. Exercises and the module exam are.</span>
            </div>

            <nav aria-label="Lesson pagination" className="grid gap-3 sm:grid-cols-2">
              {previous ? (
                <Link to={`/learn/${previous.moduleSlug}/${previous.slug}`} className="rounded-xl border p-4 hover:bg-accent/40">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ChevronLeft className="size-3" /> Previous
                  </div>
                  <div className="mt-1 text-sm font-medium">{previous.title}</div>
                </Link>
              ) : (
                <div />
              )}
              {next && (
                <Link to={`/learn/${next.moduleSlug}/${next.slug}`} className="rounded-xl border p-4 text-right hover:bg-accent/40">
                  <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                    Next <ChevronRight className="size-3" />
                  </div>
                  <div className="mt-1 text-sm font-medium">{next.title}</div>
                </Link>
              )}
            </nav>

            <LessonNotes lessonId={lesson.id} lessonTitle={lesson.title} />
          </div>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-1">
            <LessonAside lesson={lesson} module={module} headings={headings} activeId={activeId} />
          </div>
        </aside>
      </div>
    </div>
  )
}
