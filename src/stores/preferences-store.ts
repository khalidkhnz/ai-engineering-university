import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ReadingSize = 'compact' | 'comfortable' | 'large'

interface PreferencesStore {
  theme: ThemePreference
  readingSize: ReadingSize
  setTheme(theme: ThemePreference): void
  setReadingSize(size: ReadingSize): void
}

// Kept in localStorage (not IndexedDB) because index.html reads the theme
// synchronously before React mounts, to avoid a light/dark flash.
export const PREFERENCES_KEY = 'aeu-preferences'

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set) => ({
      theme: 'system',
      readingSize: 'comfortable',
      setTheme: (theme) => set({ theme }),
      setReadingSize: (readingSize) => set({ readingSize }),
    }),
    { name: PREFERENCES_KEY, version: 1 },
  ),
)
