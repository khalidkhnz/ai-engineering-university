import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/components/layout/app-shell'
import { RouteError } from '@/components/layout/route-error'
import { NotFound } from '@/components/shared/not-found'

const page = (load: () => Promise<{ default: React.ComponentType }>) => {
  const Component = lazy(load)
  return <Component />
}

export const routes = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: page(() => import('@/features/dashboard/dashboard-page')) },
      { path: 'roadmap', element: page(() => import('@/features/curriculum/roadmap-page')) },
      { path: 'courses', element: page(() => import('@/features/curriculum/courses-page')) },
      { path: 'courses/:moduleSlug', element: page(() => import('@/features/curriculum/course-detail-page')) },
      { path: 'learn/:moduleSlug/:lessonSlug', element: page(() => import('@/features/learning/lesson-page')) },
      { path: 'labs', element: page(() => import('@/features/labs/labs-page')) },
      { path: 'projects', element: page(() => import('@/features/projects/projects-page')) },
      { path: 'assessments', element: page(() => import('@/features/assessments/assessments-page')) },
      { path: 'assessments/:assessmentId', element: page(() => import('@/features/assessments/assessment-page')) },
      { path: 'interview', element: page(() => import('@/features/interview-prep/interview-page')) },
      { path: 'system-design', element: page(() => import('@/features/system-design/system-design-page')) },
      { path: 'debugging', element: page(() => import('@/features/debugging/debugging-page')) },
      { path: 'glossary', element: page(() => import('@/features/glossary/glossary-page')) },
      { path: 'bookmarks', element: page(() => import('@/features/bookmarks/bookmarks-page')) },
      { path: 'notes', element: page(() => import('@/features/notes/notes-page')) },
      { path: 'search', element: page(() => import('@/features/search/search-page')) },
      { path: 'stats', element: page(() => import('@/features/stats/stats-page')) },
      { path: 'settings', element: page(() => import('@/features/settings/settings-page')) },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routes)
