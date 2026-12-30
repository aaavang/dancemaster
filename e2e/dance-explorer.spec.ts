import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const placeOf = async (page: Page, dancer: string) => {
  const { x, y } = (await page.locator(`#${dancer}`).boundingBox())!
  return { x: Math.round(x), y: Math.round(y) }
}

const rowOf = (page: Page, id: string) => page.locator(`[data-part="${id}"] > .part`)
const jumpTo = (page: Page, id: string) => rowOf(page, id).locator('.jump').click()
/** What it says is being danced, as far down as you can see */
const danced = (page: Page) => page.locator('.danced:visible > .part:visible .jump > span:first-child')

async function openDance(page: Page, query: string): Promise<void> {
  await page.clock.install()
  await page.goto(`/dance-explorer.html${query}`)
  await expect(page.locator('#dance-info')).toHaveText(/bars$/)
  // From here on, time only passes when a test says so
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

test('is linked from the main page, and lists every dance there', async ({ page }) => {
  await page.goto('/')
  const names = await page.locator('#dances button').allTextContents()
  await page.getByRole('link', { name: 'Dance Explorer' }).click()
  await expect(page.locator('#dance-list button')).toHaveText(names)
  await page.getByRole('button', { name: 'Gates of Derry' }).click()
  await expect(page.locator('#dance-title')).toHaveText('Gates of Derry')
  await expect(page.locator('#dance-info')).toHaveText('80 bars')
  await expect(page).toHaveURL(/dance=Gates\+of\+Derry$/)
})

test('shows what a dance is made of, and opens it all the way', async ({ page }) => {
  await openDance(page, "?dance=St.+Patrick's+Day")
  await expect(rowOf(page, '0')).toContainText('Lead Around1–16')
  await expect(rowOf(page, '1.0')).toContainText('sides17–24')
  await expect(rowOf(page, '1.0.1')).toBeHidden()
  await page.getByRole('button', { name: 'Parts of sides', exact: true }).first().click()
  await expect(rowOf(page, '1.0.1')).toContainText('risingStep19–20')

  await page.getByLabel('Open all').check()
  await expect(page.locator('#dance-parts ul[hidden]')).toHaveCount(0)
  await page.getByLabel('Open all').uncheck()
  await expect(rowOf(page, '1.0.1')).toBeHidden()
  await expect(rowOf(page, '1.0')).toBeVisible()
})

test('jumps to a part, back and forth, and dances on from there', async ({ page }) => {
  await openDance(page, '?dance=Walls+of+Limerick')
  // It has been dancing for a second
  await jumpTo(page, '0')
  const home = await placeOf(page, 'first-top-lead')
  await jumpTo(page, '3')
  await expect(page).toHaveURL(/part=3$/)
  const late = await placeOf(page, 'first-top-lead')
  await page.clock.runFor(1500)
  await expect(danced(page).first()).toBeVisible()
  expect(await placeOf(page, 'first-top-lead')).not.toEqual(late)
  await expect(rowOf(page, '3').locator('..')).toHaveClass(/danced/)
  await expect(rowOf(page, '0').locator('..')).not.toHaveClass(/danced/)

  await jumpTo(page, '0')
  expect(await placeOf(page, 'first-top-lead')).toEqual(home)
  await jumpTo(page, '3')
  expect(await placeOf(page, 'first-top-lead')).toEqual(late)

  // To the end, and again
  await page.clock.runFor(20000)
  await expect(page.locator('#play')).toHaveText('Play')
  await expect(page.locator('.danced')).toHaveCount(0)
  await page.getByRole('button', { name: 'Play' }).click()
  await expect(page).not.toHaveURL(/part=/)
  expect(await placeOf(page, 'first-top-lead')).toEqual(home)
  await expect(page.locator('#dance-warnings')).toBeHidden()
})

test('jumps while paused, and to parts of moves', async ({ page }) => {
  await openDance(page, "?dance=St.+Patrick's+Day")
  await page.clock.runFor(1000)
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.getByLabel('Open all').check()
  await jumpTo(page, '1.0.1')
  await expect(page.locator('#play')).toHaveText('Pause')
  await page.clock.runFor(500)
  await expect(page.locator('#header')).toHaveText(/^Sides - [56]$/)
  // The figure, the move and its part
  await expect(danced(page)).toHaveText(['Sides, Half Right and Left', 'sides', 'risingStep'])
  await page.clock.runFor(3000)
  await expect(page.locator('#dance-warnings')).toBeHidden()
})

test('opens a link to a part of a dance, and ignores one that is not there', async ({ page }) => {
  await openDance(page, "?dance=St.+Patrick's+Day&part=1.0.1")
  await expect(rowOf(page, '1.0.1')).toBeVisible()
  await expect(danced(page).last()).toHaveText('risingStep')
  await page.goto("/dance-explorer.html?dance=St.+Patrick's+Day&part=99.9")
  await expect(danced(page).last()).toHaveText('leadAroundAndReturn')
  await expect(page).not.toHaveURL(/part=/)
})

test('keeps its place in the dance when the window changes size', async ({ page }) => {
  await openDance(page, '?dance=Walls+of+Limerick&part=2')
  await page.clock.runFor(1000)
  await page.setViewportSize({ width: 1000, height: 600 })
  await expect(rowOf(page, '2').locator('..')).toHaveClass(/danced/)
  await expect(page.locator('#play')).toHaveText('Pause')
})
