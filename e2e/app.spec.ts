import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const FRAME_MS = 50

/** Open the app on a clock we control, so whole dances can be fast-forwarded */
async function openApp(page: Page): Promise<string[]> {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text())
  })
  await page.clock.install()
  // Fewer animation frames make fast-forwarding several times quicker
  await page.addInitScript((frameMs) => {
    window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(performance.now()), frameMs)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  }, FRAME_MS)
  await page.goto('/')
  await expect(page.locator('.dancer')).toHaveCount(8)
  return problems
}

/** Fast-forward until the dancers have stood still for a while */
async function untilStill(page: Page): Promise<void> {
  // The header counts the beats, even while everyone claps on the spot
  const look = async () => (await page.locator('#dance-floor').innerHTML()) + (await page.locator('#header').innerHTML())
  let before = await look()
  for (let seconds = 0; seconds < 600; seconds += 3) {
    await page.clock.runFor(3000)
    const after = await look()
    if (after === before) return
    before = after
  }
  throw new Error('the dancers never stopped')
}

async function clickMove(page: Page, category: string, move: string): Promise<void> {
  const section = page.locator('.accordion-section').filter({
    has: page.locator('.accordion-header', { hasText: new RegExp(`^${category}$`) }),
  })
  if ((await section.getAttribute('data-expanded')) !== 'true') await section.locator('.accordion-header').click()
  await section.locator('.accordion-body').getByRole('button', { name: move, exact: true }).click()
}

async function addToMoveList(page: Page, move: string): Promise<void> {
  await page.locator('#move-search').fill(move)
  await page.locator('#move-search-results li').first().click()
}

async function placeOf(page: Page, dancer: string): Promise<{ x: number; y: number }> {
  const { x, y } = (await page.locator(`#${dancer}`).boundingBox())!
  return { x: Math.round(x), y: Math.round(y) }
}

test('loads with eight dancers and all the controls', async ({ page }) => {
  await openApp(page)
  for (const place of ['first-top', 'second-top', 'first-side', 'second-side']) {
    await expect(page.locator(`#${place}-lead`)).toBeVisible()
    await expect(page.locator(`#${place}-follow`)).toBeVisible()
  }
  await expect(page.locator('#formations button')).toHaveText([
    'EIGHT_HAND_SQUARE',
    'TWO_FACING_TWO',
    'THREE_FACING_THREE',
    'FOUR_FACING_FOUR',
    'TWO_COUPLE_LINES',
    'THREE_COUPLE_LINES',
    'FIVE_COUPLE_LINES',
    'SIX_COUPLE_LINES',
    'ALTERNATING_LINES',
    'THREE_COUPLE_RING',
    'SIX_COUPLE_RING',
    'EIGHT_COUPLE_RING',
  ])
  await expect(page.locator('#dances button')).toHaveText(['The Three Tunes', 'Bonfire Dance', 'Walls of Limerick', 'The Sweets of May', "St. Patrick's Day", 'Eight-Hand Reel', 'Morris Reel', 'The Cross Reel', 'High-Cauled Cap', 'Eight-Hand Jig', 'Four-Hand Reel', 'Humours of Bandon', 'Trip to the Cottage', 'Siege of Carrick', 'Antrim Reel', 'An Rince Mór', 'Rince Fada', 'Haste to the Wedding', 'Glencar Reel', "Haymakers' Jig", 'Bridge of Athlone', 'Waves of Tory', 'Gates of Derry', 'Harvest-Time Jig', 'Fairy Reel', 'Rakes of Mallow', 'Siege of Ennis', 'Duke Reel', "Lannigan's Ball", 'Sixteen-Hand Reel'])
  const categories = page.locator('.accordion-body')
  await expect(categories).toHaveCount(12)
  for (const category of await categories.all()) expect(await category.locator('button').count()).toBeGreaterThan(0)
  await expect(page.locator('#dance-warnings')).toBeHidden()
})

test('centers the dancers on the middle of the floor', async ({ page }) => {
  await openApp(page)
  await clickMove(page, 'Special', 'goHome')
  await untilStill(page)
  const middleOf = async (selector: string) => {
    const boxes = await page.locator(selector).evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON()))
    return {
      x: (Math.min(...boxes.map((b) => b.left)) + Math.max(...boxes.map((b) => b.right))) / 2,
      y: (Math.min(...boxes.map((b) => b.top)) + Math.max(...boxes.map((b) => b.bottom))) / 2,
    }
  }
  const center = await middleOf('#center-point')
  const dancers = await middleOf('.arrow')
  expect(dancers.x).toBeCloseTo(center.x, 0)
  expect(dancers.y).toBeCloseTo(center.y, 0)
})

test('seats the spare dancers when switching to a smaller formation', async ({ page }) => {
  await openApp(page)
  await page.getByRole('button', { name: 'TWO_FACING_TWO' }).click()
  await untilStill(page)

  await expect(page.locator('.dancer')).toHaveCount(8)
  await expect(page.locator('.dancer[id^="table-"]')).toHaveCount(4)
  for (const role of ['first-top-lead', 'first-top-follow', 'second-top-lead', 'second-top-follow']) {
    await expect(page.locator(`#${role}`)).toBeVisible()
  }
})

test('swaps partners when a move button is clicked', async ({ page }) => {
  await openApp(page)
  await page.getByRole('button', { name: 'TWO_FACING_TWO' }).click()
  await untilStill(page)
  const lead = await placeOf(page, 'first-top-lead')
  const follow = await placeOf(page, 'first-top-follow')
  expect(lead).not.toEqual(follow)

  await clickMove(page, 'Partner', 'switchWithPartner')
  await untilStill(page)

  await expect(page.locator('#header')).toContainText('Switch With Partner')
  expect(await placeOf(page, 'first-top-lead')).toEqual(follow)
  expect(await placeOf(page, 'first-top-follow')).toEqual(lead)
})

for (const [dance, lastMove] of [
  ['The Three Tunes', 'Roly Poly'],
  ['Bonfire Dance', 'Bow to New Partner'],
  ['Walls of Limerick', 'Dance Around'],
  ['The Sweets of May', 'Two Threes'],
  ["St. Patrick's Day", 'Lead Around and Swing Home'],
  ['Eight-Hand Reel', 'Around the House'],
  ['Morris Reel', 'Around the House'],
  ['The Cross Reel', 'Around the House'],
  ['High-Cauled Cap', 'Around the House'],
  ['Eight-Hand Jig', 'Around the House'],
  ['Four-Hand Reel', 'Lead Around and Return'],
  ['Humours of Bandon', 'Lead Around and Return'],
  ['Trip to the Cottage', 'Two Threes'],
  ['Siege of Carrick', 'Swing Out to the Next Couple'],
  ['Antrim Reel', 'Swing Out to the Next Couple'],
  ['An Rince Mór', 'Lead Around'],
  ['Rince Fada', 'Swing Around the Next Couple'],
  ['Haste to the Wedding', "Swing to the Next Couple's Place"],
  ['Glencar Reel', 'Full Chain'],
  ["Haymakers' Jig", 'Cast Off and Under the Arch'],
  ['Bridge of Athlone', 'Under the Bridge'],
  ['Waves of Tory', 'Cast Off and Under the Arch'],
  ['Gates of Derry', "Swing to the Next Couple's Place"],
  ['Harvest-Time Jig', 'Advance, Retire and Pass Through'],
  ['Fairy Reel', 'Advance, Retire and Pass Through'],
  ['Rakes of Mallow', 'Swing Out to the Next Trio'],
  ['Siege of Ennis', 'Advance, Retire and Pass Through'],
  ['Duke Reel', 'Swing Around'],
  ["Lannigan's Ball", 'Ring Anticlockwise'],
  ['Sixteen-Hand Reel', 'Swing Around'],
]) {
  test(`dances ${dance} to the end without warnings`, async ({ page }) => {
    test.setTimeout(150_000)
    const problems = await openApp(page)
    await page.getByRole('button', { name: dance }).click()
    await untilStill(page)

    await expect(page.locator('#header')).toContainText(lastMove)
    await expect(page.locator('#dance-warnings')).toBeHidden()
    expect(problems).toEqual([])
  })
}

test('shows choreography warnings until they are cleared', async ({ page }) => {
  await openApp(page)
  await clickMove(page, 'Special', 'goHome')
  await untilStill(page)

  // Two moves turning the same dancers at once
  await clickMove(page, 'Partner', 'swingPartner')
  await clickMove(page, 'Facing', 'faceCurrentPartner')
  const warnings = page.locator('#dance-warnings')
  await expect(warnings).toBeVisible()
  await expect(warnings).toContainText('first-top-lead started a turn before finishing the last one')

  await untilStill(page)
  await warnings.getByRole('button', { name: 'Clear warnings' }).click()
  await expect(warnings).toBeHidden()
})

test('saves, reloads and plays a list of moves', async ({ page }) => {
  const problems = await openApp(page)
  await addToMoveList(page, 'quarterCircleLeft')
  await addToMoveList(page, 'leadAroundAndReturn')
  const names = page.locator('#move-queue .move-name')
  await expect(names).toHaveText(['quarterCircleLeft', 'leadAroundAndReturn'])
  await page.locator('#save-queue').click()

  await page.reload()
  await expect(names).toHaveCount(0)
  await page.locator('#load-queue').click()
  await expect(names).toHaveText(['quarterCircleLeft', 'leadAroundAndReturn'])

  await page.locator('#play-queue').click()
  await untilStill(page)
  await expect(page.locator('#header')).toContainText('Lead Around and Return')
  await expect(page.locator('#play-queue')).toBeEnabled()
  expect(problems).toEqual([])
})

test('grays out moves that need another formation', async ({ page }) => {
  await openApp(page)
  const button = (move: string) => page.locator('.accordion-body').getByRole('button', { name: move, exact: true, includeHidden: true })
  await expect(button('heyes')).toBeDisabled()
  await expect(button('heyes')).toHaveAttribute('title', 'Only in TWO_FACING_TWO')
  await expect(button('fullChain')).toBeEnabled()

  // They can still go on the list, for after changing the formation
  const results = page.locator('#move-search-results li')
  await page.locator('#move-search').fill('advanceThrough')
  await expect(results.first()).toHaveClass(/unsupported/)
  await expect(results.first()).toContainText('Only in TWO_FACING_TWO')
  // The ones that fit come first
  await page.locator('#move-search').fill('ring')
  await expect(results.first()).toBeVisible()
  const areGray = await results.evaluateAll((items) => items.map((item) => item.classList.contains('unsupported')))
  expect(new Set(areGray).size).toBe(2)
  expect(areGray).toEqual([...areGray].sort())
  await addToMoveList(page, 'heyes')
  await expect(page.locator('#play-queue')).toBeDisabled()
  const listed = page.locator('#move-queue li')
  await expect(listed).toHaveClass(/unsupported/)
  await expect(listed).toContainText('Only in TWO_FACING_TWO')

  await page.getByRole('button', { name: 'TWO_FACING_TWO' }).click()
  await untilStill(page)
  await expect(button('heyes')).toBeEnabled()
  await expect(button('sidesDanceAround')).toBeDisabled()
  await expect(listed).not.toHaveClass(/unsupported/)
  await expect(page.locator('#play-queue')).toBeEnabled()
})

test('leaves out moves on the list that need another formation', async ({ page }) => {
  const problems = await openApp(page)
  await addToMoveList(page, 'heyes')
  await addToMoveList(page, 'quarterCircleLeft')
  await addToMoveList(page, 'linkArmsWithNextCouple')
  await page.locator('#play-queue').click()
  await expect(page.locator('#play-queue')).toBeDisabled()
  await untilStill(page)
  await expect(page.locator('#header')).toContainText('Quarter Circle')
  await expect(page.locator('#play-queue')).toBeEnabled()
  expect(problems).toEqual([])
})

test('puts the dance in the address, to copy and share', async ({ page }) => {
  await openApp(page)
  const danceInAddress = () => new URL(page.url()).searchParams.get('dance')
  expect(danceInAddress()).toBeNull()
  await page.getByRole('button', { name: "St. Patrick's Day" }).click()
  expect(danceInAddress()).toBe("St. Patrick's Day")
  // The controls close when you choose a dance
  await page.locator('#panel-toggle').click()
  await page.clock.runFor(1000)
  await page.getByRole('button', { name: 'Humours of Bandon' }).click()
  expect(danceInAddress()).toBe('Humours of Bandon')

  // Whoever opens the link sees the same dance, which is for four
  await page.goto(page.url())
  await page.clock.runFor(6000)
  await expect(page.locator('.dancer[id^="table-"]')).toHaveCount(4)
  await expect(page.locator('#header')).toContainText('Lead Around')
  expect(danceInAddress()).toBe('Humours of Bandon')

  // It isn't that dance any more after choosing something else
  await page.getByRole('button', { name: 'TWO_FACING_TWO' }).click()
  expect(danceInAddress()).toBeNull()
})

test('shares a list of moves as a link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openApp(page)
  await addToMoveList(page, 'seeSaw')
  await addToMoveList(page, 'swingPartner')
  await page.locator('#share-queue').click()
  await expect(page.locator('#share-queue')).toHaveText('Copied!')

  await page.goto(await page.evaluate(() => navigator.clipboard.readText()))
  await expect(page.locator('#move-queue .move-name')).toHaveText(['seeSaw', 'swingPartner'])
  expect(new URL(page.url()).searchParams.has('moves')).toBe(false)
})
