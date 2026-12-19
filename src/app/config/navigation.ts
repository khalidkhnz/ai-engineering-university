import {
  Bookmark,
  Bug,
  ChartNoAxesColumn,
  ClipboardCheck,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Library,
  Map,
  MessagesSquare,
  Network,
  NotebookPen,
  Search,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Learn',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/roadmap', label: 'Roadmap', icon: Map },
      { to: '/courses', label: 'Courses', icon: GraduationCap },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/labs', label: 'Practical Labs', icon: FlaskConical },
      { to: '/projects', label: 'Projects', icon: FolderKanban },
      { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
      { to: '/interview', label: 'Interview Prep', icon: MessagesSquare },
      { to: '/system-design', label: 'System Design', icon: Network },
      { to: '/debugging', label: 'Debugging', icon: Bug },
    ],
  },
  {
    label: 'Library',
    items: [
      { to: '/glossary', label: 'Glossary', icon: Library },
      { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
      { to: '/notes', label: 'My Notes', icon: NotebookPen },
      { to: '/search', label: 'Search', icon: Search },
    ],
  },
  {
    label: 'You',
    items: [
      { to: '/stats', label: 'Statistics', icon: ChartNoAxesColumn },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]
