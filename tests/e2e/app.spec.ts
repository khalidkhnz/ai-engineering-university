import { expect, test, type Page } from '@playwright/test'

const LESSON = '/learn/attention-mechanism/why-attention'

/** Waits until a record has reached IndexedDB, so a full reload cannot abort the write. */
async function persisted(page: Page, store: string, key: string, field?: [string, unknown]) {
  await page.waitForFunction(
    ([store, key, field]) =>
      new Promise<boolean>((resolve) => {
        const open = indexedDB.open('ai-engineering-university')
        open.onerror = () => resolve(false)
        open.onsuccess = () => {
          const db = open.result
          const get = db.transaction(store).objectStore(store).get(key)
          get.onsuccess = () => {
            db.close()
            resolve(!!get.result && (!field || get.result[field[0]] === field[1]))
          }
          get.onerror = () => resolve(false)
        }
      }),
    [store, key, field] as const,
  )
}

const goViaSidebar = (page: Page, name: string) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click()

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

test('1. opens the application with a data-driven dashboard', async ({ page }) => {
  const errors = trackConsoleErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
  await expect(page.getByText('0 / ')).toBeVisible() // fresh learner: zero lessons, nothing invented
  expect(errors).toEqual([])
})

test('2. navigates to a course', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Courses' }).click()
  await page.getByLabel('Filter courses').fill('attention')
  await page.getByRole('link', { name: /The Attention Mechanism/ }).click()
  await expect(page.getByRole('heading', { name: 'The Attention Mechanism', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Lessons' })).toBeVisible()
})

test('3. opens a lesson with rendered content and diagrams', async ({ page }) => {
  await page.goto('/courses/attention-mechanism')
  await page.getByTestId('start-course').click()
  await expect(page.getByRole('heading', { name: 'Why Attention Exists', level: 1 })).toBeVisible()
  await expect(
    page
      .getByTestId('lesson-content')
      .getByRole('heading', { name: /fixed-length|one vector/i })
      .first(),
  ).toBeVisible()
  await expect(page.locator('[data-testid="mermaid-diagram"][data-state="ok"]').first()).toBeVisible({ timeout: 15_000 })
})

test('4 + 5. marks a lesson complete and keeps it after reload', async ({ page }) => {
  await page.goto(LESSON)
  const button = page.getByTestId('mark-complete')
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await persisted(page, 'lessons', 'attn-why-attention', ['status', 'completed'])
  await page.reload()
  await expect(page.getByTestId('mark-complete')).toHaveAttribute('aria-pressed', 'true')
  await goViaSidebar(page, 'Dashboard')
  await expect(page.getByText('1 / ', { exact: false }).first()).toBeVisible()
})

test('6. takes an assessment and sees answers only after submitting', async ({ page }) => {
  await page.goto('/assessments/attn-check-sdpa')
  await expect(page.getByText('Correct answer')).toHaveCount(0)
  await page.getByLabel('(n × d_v)').check()
  await page.getByLabel('axis -1 (keys)').check()
  await page.getByLabel('d_k', { exact: true }).check()
  await page.getByLabel('False').check()
  await page.getByRole('button', { name: 'Submit answers' }).click()
  await expect(page.getByTestId('assessment-score')).toContainText('100%')
  const attemptId = new URL(page.url()).searchParams.get('attempt')
  if (attemptId) await persisted(page, 'attempts', attemptId)
  await goViaSidebar(page, 'Assessments')
  await expect(page.getByText('100% best')).toBeVisible()
})

test('7. saves a bookmark', async ({ page }) => {
  await page.goto(LESSON)
  await page.getByTestId('bookmark-toggle').click()
  await expect(page.getByTestId('bookmark-toggle')).toHaveAttribute('aria-pressed', 'true')
  await goViaSidebar(page, 'Bookmarks')
  await expect(page.getByTestId('bookmark-list').getByRole('link', { name: 'Why Attention Exists' })).toBeVisible()
})

test('8. creates a note', async ({ page }) => {
  await page.goto(LESSON)
  const notes = page.getByTestId('lesson-notes')
  await notes.getByLabel('Note body').fill('Fixed-length context vector is the bottleneck.')
  await notes.getByRole('button', { name: 'Save note' }).click()
  await goViaSidebar(page, 'My Notes')
  await expect(page.getByTestId('notes-list')).toContainText('Fixed-length context vector is the bottleneck.')
})

test('9. searches lesson text', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Search the curriculum').fill('online softmax')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('search-results').getByRole('link').first()).toContainText(/Attention at Scale|Online softmax/)
})

test('10. switches theme and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).not.toHaveClass(/dark/)
  await page.getByTestId('theme-toggle').click() // system -> light
  await expect(html).not.toHaveClass(/dark/)
  await page.getByTestId('theme-toggle').click() // light -> dark
  await expect(html).toHaveClass(/dark/)
  await page.reload()
  await expect(html).toHaveClass(/dark/)
})

test('every primary route renders without errors', async ({ page }) => {
  const errors = trackConsoleErrors(page)
  const routes = [
    '/',
    '/roadmap',
    '/courses',
    '/courses/attention-mechanism',
    '/courses/linear-algebra',
    '/labs',
    '/projects',
    '/assessments',
    '/assessments/attn-exam',
    '/interview',
    '/system-design',
    '/debugging',
    '/glossary',
    '/bookmarks',
    '/notes',
    '/search',
    '/stats',
    '/settings',
  ]
  for (const route of routes) {
    await page.goto(route)
    await expect(page.locator('main h1').first(), route).toBeVisible()
    await expect(page.getByText('Something went wrong'), route).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

test('every diagram in every lesson renders', async ({ page }) => {
  await page.goto('/courses/attention-mechanism')
  await expect(page.getByRole('heading', { name: 'Lessons' })).toBeVisible()
  const hrefs = await page
    .locator('a[href^="/learn/attention-mechanism/"]')
    .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
  expect(hrefs.length).toBeGreaterThanOrEqual(5)
  for (const href of hrefs) {
    await page.goto(href)
    const diagrams = page.getByTestId('mermaid-diagram')
    await expect(page.getByTestId('lesson-content').locator('h2').first()).toBeVisible()
    const count = await diagrams.count()
    for (let i = 0; i < count; i++) {
      await diagrams.nth(i).scrollIntoViewIfNeeded()
      await expect(diagrams.nth(i), `${href} diagram ${i}`).toHaveAttribute('data-state', 'ok', { timeout: 15_000 })
    }
  }
})
