import { Monitor, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePreferencesStore, type ThemePreference } from '@/stores/preferences-store'

const next: Record<ThemePreference, ThemePreference> = { light: 'dark', dark: 'system', system: 'light' }
const icons = { light: Sun, dark: Moon, system: Monitor }

export function ThemeToggle() {
  const theme = usePreferencesStore((s) => s.theme)
  const setTheme = usePreferencesStore((s) => s.setTheme)
  const Icon = icons[theme]
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(next[theme])}
      aria-label={`Theme: ${theme}. Switch to ${next[theme]}`}
      title={`Theme: ${theme}`}
      data-testid="theme-toggle"
    >
      <Icon />
    </Button>
  )
}
