import { Download, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { PageHeader } from '@/components/shared/page-header'
import { Section } from '@/components/shared/section'
import { Button } from '@/components/ui/button'
import { MasteryLegend } from '@/features/curriculum/mastery-legend'
import { useLearningStore } from '@/stores/learning-store'
import { usePreferencesStore, type ReadingSize, type ThemePreference } from '@/stores/preferences-store'
import { learnerBackupSchema } from '@/types/learner'

export default function SettingsPage() {
  const { theme, readingSize, setTheme, setReadingSize } = usePreferencesStore()
  const exportBackup = useLearningStore((s) => s.exportBackup)
  const importBackup = useLearningStore((s) => s.importBackup)
  const resetAll = useLearningStore((s) => s.resetAll)
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)

  const download = async () => {
    const backup = await exportBackup()
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `aeu-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMessage('Backup downloaded.')
  }

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const parsed = learnerBackupSchema.safeParse(JSON.parse(await f.text()))
      if (!parsed.success) throw new Error('This file is not a valid AI Engineering University backup.')
      if (!window.confirm('Importing replaces all current progress, notes and bookmarks with the backup. Continue?')) return
      await importBackup(parsed.data)
      setMessage('Backup imported.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : String(err))
    }
  }

  const reset = async () => {
    if (!window.confirm('Delete ALL progress, attempts, exercises, notes and bookmarks from this browser? This cannot be undone.')) return
    await resetAll()
    setMessage('All learning data deleted.')
  }

  const choice = <T extends string>(value: T, current: T, set: (v: T) => void, label: string) => (
    <Button
      key={value}
      variant={current === value ? 'default' : 'outline'}
      size="sm"
      onClick={() => set(value)}
      aria-pressed={current === value}
    >
      {label}
    </Button>
  )

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <PageHeader title="Settings" />
      <Section title="Theme">
        <div className="flex gap-2">
          {(['light', 'dark', 'system'] as ThemePreference[]).map((t) => choice(t, theme, setTheme, t[0]!.toUpperCase() + t.slice(1)))}
        </div>
      </Section>
      <Section title="Lesson text size">
        <div className="flex gap-2">
          {(
            [
              ['compact', 'Compact'],
              ['comfortable', 'Comfortable'],
              ['large', 'Large'],
            ] as [ReadingSize, string][]
          ).map(([v, l]) => choice(v, readingSize, setReadingSize, l))}
        </div>
      </Section>
      <Section
        title="Your data"
        description="Progress lives only in this browser (IndexedDB). Export a backup to move it to another browser or keep it safe."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void download()}>
            <Download /> Export backup
          </Button>
          <Button variant="outline" onClick={() => file.current?.click()}>
            <Upload /> Import backup
          </Button>
          <input
            ref={file}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void upload(e)}
            aria-label="Backup file"
          />
          <Button variant="destructive" onClick={() => void reset()}>
            Delete all learning data
          </Button>
        </div>
        {message && (
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </Section>
      <Section title="Mastery rules">
        <MasteryLegend />
      </Section>
    </div>
  )
}
