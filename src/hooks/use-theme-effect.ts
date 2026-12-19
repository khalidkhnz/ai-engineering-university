import { useEffect } from 'react'
import { usePreferencesStore } from '@/stores/preferences-store'

export function useThemeEffect() {
  const theme = usePreferencesStore((s) => s.theme)
  const readingSize = usePreferencesStore((s) => s.readingSize)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.readingSize = readingSize
  }, [readingSize])
}
