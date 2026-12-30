import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const FORM = 'https://forms.example/viewform?usp=pp_url&entry.1=DETAILS'

/** Stand in for the real form, so tests never send anything to it */
async function useTestForm(page: Page): Promise<void> {
  await page.route('**/feedback/formLink.ts*', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: `export const FORM_LINK = '${FORM}'` }))
  await page.route('https://forms.example/**', (route) => route.fulfill({ contentType: 'text/html', body: 'The form' }))
}

const sentAlong = async (page: Page) => {
  const link = new URL((await page.locator('#report-dialog iframe').getAttribute('src'))!)
  expect(link.searchParams.get('embedded')).toBe('true')
  return link.searchParams.get('entry.1')!.split('\n')
}

test('reports a problem with a dance, which waits meanwhile', async ({ page }) => {
  await useTestForm(page)
  await page.clock.install()
  await page.goto('/?dance=High-Cauled+Cap')
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
  await page.clock.runFor(8000)
  const floor = () => page.locator('#dance-floor').innerHTML()

  await page.getByRole('button', { name: 'Report a problem' }).click()
  await expect(page.frameLocator('#report-dialog iframe').locator('body')).toHaveText('The form')
  const details = await sentAlong(page)
  expect(details).toContain('Dance: High-Cauled Cap')
  expect(details).toContain('Formation: EIGHT_HAND_SQUARE')
  expect(details.find((line) => line.startsWith('Step: '))).toMatch(/High-Cauled Cap .*#\d+ \w+/)
  expect(details.find((line) => line.startsWith('Link: '))).toContain('/?dance=High-Cauled+Cap')

  const before = await floor()
  await page.clock.runFor(2000)
  expect(await floor()).toBe(before)
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.locator('#report-dialog iframe')).not.toHaveAttribute('src')
  await page.clock.runFor(2000)
  expect(await floor()).not.toBe(before)
})

test('reports a problem with a move and the dancer you clicked', async ({ page }) => {
  await useTestForm(page)
  await page.clock.install()
  await page.goto('/explorer.html?move=quarterCircleLeft&formation=TWO_FACING_TWO')
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500)
  await page.locator('#first-top-lead .arrow').click({ force: true })
  await page.getByRole('button', { name: 'Report a problem' }).click()
  const details = await sentAlong(page)
  expect(details).toContain('Move: quarterCircleLeft')
  expect(details).toContain('Clicked dancer: first-top-lead')
  expect(details).toContain('Formation: TWO_FACING_TWO')
  await expect(page.locator('#play')).toHaveText('Resume')
  await page.keyboard.press('Escape')
  await expect(page.locator('#play')).toHaveText('Pause')
})
