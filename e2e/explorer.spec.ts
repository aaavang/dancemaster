import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const placeOf = async (page: Page, dancer: string) => {
  const { x, y } = (await page.locator(`#${dancer}`).boundingBox())!
  return { x: Math.round(x), y: Math.round(y) }
}

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)
// Places are rounded to whole pixels
const CLOSE = 3

async function openExplorer(page: Page, query = ''): Promise<void> {
  await page.clock.install()
  await page.goto(`/explorer.html${query}`)
  await expect(page.locator('#move-title')).not.toBeEmpty()
  // From here on, time only passes when a test says so
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

test('is linked from the main page, and lists every move there', async ({ page }) => {
  await page.goto('/')
  const names = await page.locator('.accordion-body button').allTextContents()
  await page.getByRole('link', { name: 'Move Explorer' }).click()
  await expect(page.locator('#move-title')).toHaveText('advanceAndRetire')
  const listed = await page.locator('#move-list button').allTextContents()
  // Neither of these is a move in a dance
  expect(listed.sort()).toEqual(names.filter((name) => !['mingle', 'randomizeDancerOffsets'].includes(name)).sort())
})

test('finds a move and dances it from home, over and over', async ({ page }) => {
  await openExplorer(page)
  await page.locator('#explorer-search').fill('quarterCircleL')
  await expect(page.locator('#move-list button:visible')).toHaveText([
    'quarterCircleLeft', 'leadsInnerQuarterCircleLeft', 'followsInnerQuarterCircleLeft',
    'leadsInnerQuarterCircleLeftEndHome', 'followsInnerQuarterCircleLeftEndHome',
  ])
  await page.getByRole('button', { name: 'quarterCircleLeft', exact: true }).click()
  const home = await placeOf(page, 'first-top-lead')
  const sideHome = await placeOf(page, 'first-side-lead')
  await expect(page).toHaveURL(/move=quarterCircleLeft/)

  await page.clock.runFor(2300)
  expect(distance(await placeOf(page, 'first-top-lead'), sideHome)).toBeLessThan(CLOSE)
  await expect(page.locator('#move-info')).toHaveText('4 beats (2 bars)')
  await expect(page.locator('#trails polyline')).toHaveCount(8)

  // Back home, and off again
  await page.clock.runFor(1000)
  expect(distance(await placeOf(page, 'first-top-lead'), home)).toBeLessThan(100)
  await expect(page.locator('#dance-warnings')).toBeHidden()
})

test('switches moves part way through, pauses, slows down and stops repeating', async ({ page }) => {
  await openExplorer(page, '?move=stampAndClap&formation=TWO_FACING_TWO')
  await expect(page.locator('#formation')).toHaveValue('TWO_FACING_TWO')
  await expect(page.locator('.dancer:visible')).toHaveCount(4)
  await page.clock.runFor(1500)
  await page.locator('#speed').selectOption('0.5')
  await page.getByRole('button', { name: 'advanceAndRetire', exact: true }).click()
  await page.getByLabel('Repeat').uncheck()
  const home = await placeOf(page, 'first-top-lead')

  await page.clock.runFor(2000)
  await page.getByRole('button', { name: 'Pause' }).click()
  const paused = await placeOf(page, 'first-top-lead')
  // Half way forward: at full speed it would have been all the way
  expect(paused.y - home.y).toBeGreaterThan(15)
  expect(paused.y - home.y).toBeLessThan(35)
  await page.clock.runFor(2000)
  expect(await placeOf(page, 'first-top-lead')).toEqual(paused)

  await page.getByRole('button', { name: 'Resume' }).click()
  await page.clock.runFor(7000)
  await expect(page.locator('#play')).toHaveText('Play')
  expect(distance(await placeOf(page, 'first-top-lead'), home)).toBeLessThan(CLOSE)
  await expect(page.locator('#dance-warnings')).toBeHidden()
})

test('only shows the path of a dancer you click', async ({ page }) => {
  await openExplorer(page, '?move=quarterCircleLeft')
  const paths = page.locator('#trails polyline:visible')
  const followed = page.locator('.dancer.followed')
  await page.clock.runFor(800)
  await expect(paths).toHaveCount(8)

  // Part way through the move, and they stay chosen when it starts again
  await page.locator('#first-top-lead .arrow').click({ force: true })
  await expect(paths).toHaveCount(1)
  await expect(followed).toHaveAttribute('id', 'first-top-lead')
  await page.locator('#restart').click()
  await page.clock.runFor(800)
  await expect(paths).toHaveCount(1)

  await page.locator('#first-side-follow .arrow').click({ force: true })
  await expect(paths).toHaveCount(1)
  await expect(followed).toHaveAttribute('id', 'first-side-follow')

  // Nobody has that place with two couples, so everyone is shown
  await page.locator('#formation').selectOption('TWO_FACING_TWO')
  await page.clock.runFor(800)
  await expect(paths).toHaveCount(4)
  await expect(followed).toHaveCount(0)

  // Click them again, or the floor, to go back to everyone
  for (const clickAway of [
    () => page.locator('#first-top-lead .arrow').click({ force: true }),
    () => page.locator('#trails').click({ position: { x: 5, y: 5 } }),
  ]) {
    await page.locator('#first-top-lead .arrow').click({ force: true })
    await expect(paths).toHaveCount(1)
    await clickAway()
    await expect(paths).toHaveCount(4)
    await expect(followed).toHaveCount(0)
  }
})

test('shows what a move is meant to do, and its source', async ({ page }) => {
  await openExplorer(page, '?move=firstTopsCircleAndCross')
  await expect(page.locator('#move-description blockquote')).toContainText('Leading tops advance to opposite couple, pass through')
  await expect(page.locator('#move-description figcaption')).toHaveText('High-Cauled Cap, “Circle and Cross”, PDF page 10')
  await expect(page.locator('#move-book')).toContainText('Ár Rincí Fóirne')
  await expect(page.locator('#move-path')).toHaveText('src/moves/special/circleAndCross.ts')
  await expect(page.locator('#move-dances li')).toHaveText(['High-Cauled Cap: Circle and Cross'])
  await expect(page.getByRole('link', { name: 'High-Cauled Cap' })).toHaveAttribute('href', '/?dance=High-Cauled%20Cap')
  await expect(page.locator('#move-source')).toBeHidden()
  // To the right of the floor
  const [floor, text] = [await page.locator('#stage').boundingBox(), await page.locator('#move-text').boundingBox()]
  expect(text!.x).toBeGreaterThanOrEqual(floor!.x + floor!.width)

  const middle = async () => (await page.locator('#stage').boundingBox())!.width / 2
  const before = await middle()
  await page.getByLabel('Show source').check()
  await expect(page.locator('#move-source')).toContainText('export const firstTopsCircleAndCross')
  expect(await middle()).toBeLessThan(before)
  // Long lines don't take any more room from the floor
  expect((await page.locator('#stage').boundingBox())!.width).toBeGreaterThan((await page.locator('#about').boundingBox())!.width)
  await expect(page.locator('.dancer:visible')).toHaveCount(8)

  await page.getByRole('button', { name: 'sides', exact: true }).click()
  await expect(page.locator('#move-description')).toContainText('Gents sidestep to right behind partners')
  await page.reload()
  await expect(page.locator('#move-source')).toContainText('export const sides')

  // The book doesn't have this one
  await page.getByRole('button', { name: 'pullByPartner', exact: true }).click()
  await expect(page.locator('#move-description')).toHaveText(/^Swap places with your partner/)
  await expect(page.locator('#move-book')).toBeHidden()
})

test('only offers the formations a move can be danced in', async ({ page }) => {
  await openExplorer(page, '?move=topsAdvanceAndRetire&formation=THREE_COUPLE_RING')
  const options = page.locator('#formation option')
  await expect(options).toHaveText(['EIGHT_HAND_SQUARE', 'TWO_FACING_TWO', 'EIGHT_COUPLE_RING'])
  await expect(page.locator('#formation')).toHaveValue('EIGHT_HAND_SQUARE')
  await page.getByRole('button', { name: 'advanceAndRetire', exact: true }).click()
  await expect(options).toHaveCount(12)
  await expect(page.locator('#formation')).toHaveValue('THREE_COUPLE_RING')
  await page.getByRole('button', { name: 'leadsCrossOver', exact: true }).click()
  await expect(options).toHaveText(['TWO_FACING_TWO'])
})

test('picks the formation for a move that only has one, and goes back afterwards', async ({ page }) => {
  await openExplorer(page, '?move=square')
  await expect(page.locator('#formation')).toHaveValue('TWO_FACING_TWO')
  await expect(page.locator('#formation')).toBeDisabled()
  await expect(page.locator('.dancer:visible')).toHaveCount(4)
  await page.getByRole('button', { name: 'advanceAndRetire', exact: true }).click()
  await expect(page.locator('#formation')).toHaveValue('EIGHT_HAND_SQUARE')
  await expect(page.locator('#formation')).toBeEnabled()
})
