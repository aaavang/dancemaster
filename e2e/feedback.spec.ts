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

test('submits a dance from the move builder', async ({ page }) => {
  await useTestForm(page)
  await page.clock.install()
  await page.goto('/')
  const submit = page.getByRole('button', { name: 'Submit' })
  await expect(submit).toBeDisabled()
  // Long enough that the list itself doesn't fit
  const moves = Array.from({ length: 120 }, (_, i) => ['heyes', 'seeSaw', 'swingPartner', 'quarterCircleLeft'][i % 4])
  await page.evaluate((names) => localStorage.setItem('dancemaster-move-queue', JSON.stringify(names)), moves)
  await page.reload()
  await page.getByRole('button', { name: 'TWO_FACING_TWO' }).click()
  await page.clock.runFor(8000)
  await page.locator('#load-queue').click()
  await submit.click()

  const dialog = page.getByRole('dialog', { name: 'Submit your dance' })
  await expect(dialog).toContainText('what your dance is called')
  const details = await sentAlong(page)
  expect(details).toContain('Submitted dance: 120 moves')
  expect(details).toContain('Formation: TWO_FACING_TWO')
  expect(details.find((line) => line.startsWith('Move list: '))).toContain('heyes, seeSaw, swingPartner')
  await page.getByRole('button', { name: 'Close' }).click()

  // The other button uses the same form, for something else
  await page.getByRole('button', { name: 'Report a problem' }).click()
  await expect(page.getByRole('dialog', { name: 'Report a problem' })).not.toContainText('what your dance is called')
  expect((await sentAlong(page)).join()).not.toContain('Submitted dance')
  await expect(page.locator('dialog')).toHaveCount(1)

  // The link has the whole dance, in the formation it's for
  await page.goto(details.find((line) => line.startsWith('Link: '))!.replace('Link: ', ''))
  await expect(page.locator('#move-queue .move-name')).toHaveText(moves)
  await expect(page.locator('#move-queue li.unsupported')).toHaveCount(0)
  await expect(page.locator('.dancer[id^="table-"]')).toHaveCount(4)
  expect(new URL(page.url()).search).toBe('')
})

test('submits a move and a dance from the builders', async ({ page }) => {
  await useTestForm(page)
  await page.goto('/move-builder.html')
  const submit = page.getByRole('button', { name: 'Submit' })
  await expect(submit).toBeDisabled()
  await page.locator('#made-name').fill('Tops In')
  await page.locator('#made-name').press('Enter')
  await page.locator('#move-list').getByRole('button', { name: 'topsAdvanceAndRetire', exact: true }).click()
  await submit.click()
  await expect(page.getByRole('dialog', { name: 'Submit your move' })).toContainText('Your move is filled in already')
  const move = await sentAlong(page)
  expect(move).toContain('Submitted move: Tops In')
  expect(move).toContain('Length: 4 bars · everyone ends at home')
  expect(move).toContain('Made of: topsAdvanceAndRetire')

  await page.goto('/dance-builder.html')
  await page.locator('#move-list').getByRole('button', { name: 'Tops In', exact: true }).click()
  await submit.click()
  await expect(page.getByRole('dialog', { name: 'Submit your dance' })).toBeVisible()
  const dance = await sentAlong(page)
  expect(dance).toContain('Submitted dance: My dance')
  expect(dance).toContain('Made of: Figure 1: “Tops In”')
  expect(dance).toContain('Their own moves: “Tops In” = topsAdvanceAndRetire')

  // The link has everything, for somebody who doesn't have that move
  await page.evaluate(() => localStorage.clear())
  await page.goto(dance.find((line) => line.startsWith('Link: '))!.replace('Link: ', ''))
  await expect(page.locator('#dance-title')).toHaveText('My dance')
  await expect(page.locator('#dance-info')).toHaveText('4 bars · everyone ends at home')
  await expect(page.locator('#move-list').getByRole('button', { name: 'Tops In', exact: true })).toBeVisible()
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
