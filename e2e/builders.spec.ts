import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const libraryMove = (page: Page, name: string) => page.locator('#move-list').getByRole('button', { name, exact: true })
const add = (page: Page, name: string) => libraryMove(page, name).click()
const press = (page: Page, label: string) => page.getByRole('button', { name: label, exact: true }).click()
/** What each step says, without its buttons */
const steps = (page: Page) => page.locator('#dance-parts li[data-part*="."] > .part .jump > span:first-child')
const figures = (page: Page) => page.locator('#dance-parts .part input')
const figureNames = (page: Page) => figures(page).evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value))
const info = (page: Page) => page.locator('#dance-info')

async function call(page: Page, name: string): Promise<void> {
  await page.locator('#made-name').fill(name)
  await page.locator('#made-name').press('Enter')
}

function collectProblems(page: Page): string[] {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type())) problems.push(message.text()) })
  return problems
}

test('makes a move out of others, and uses it in a dance', async ({ page }) => {
  const problems = collectProblems(page)
  await page.goto('/')
  await page.getByRole('link', { name: 'Move Builder' }).click()
  await expect(info(page)).toHaveText('Click a move to start your move')
  await expect(page.locator('#made-share')).toBeDisabled()

  await add(page, 'topsAdvanceAndRetire')
  await expect(info(page)).toHaveText('4 bars · everyone ends at home')
  await expect(page.locator('#header')).toContainText('Advance')
  await press(page, 'Add a move at the same time as topsAdvanceAndRetire')
  await expect(page.locator('#adding-to')).toHaveText('Click a move to dance it at the same time as topsAdvanceAndRetire')
  await add(page, 'sidesAdvanceAndRetire')
  await add(page, 'fullChain')
  await expect(steps(page)).toHaveText(['At the same time', 'fullChain'])
  await expect(page.locator('.together li > span')).toHaveText(['topsAdvanceAndRetire', 'sidesAdvanceAndRetire'])
  await expect(info(page)).toHaveText('12 bars · everyone ends at home')
  await call(page, 'In and Around')
  await expect(page).toHaveURL(/move=In\+and\+Around$/)

  // It's kept, and can't be put in itself
  await page.reload()
  await expect(page.locator('#dance-title')).toHaveText('In and Around')
  await expect(steps(page)).toHaveText(['At the same time', 'fullChain'])
  await expect(libraryMove(page, 'In and Around')).toBeDisabled()

  await page.getByRole('link', { name: 'Dance Builder' }).click()
  await add(page, 'In and Around')
  await add(page, 'seeSaw')
  await expect(steps(page)).toHaveText(['In and Around', 'seeSaw'])
  await expect(page.locator('[data-part="0.1"] > .part .bars')).toHaveText(/^13/)
  await expect(page.locator('[data-part="0.1"]')).toHaveClass(/danced/)
  // Click a step to dance from there
  await steps(page).first().click()
  await expect(page.locator('[data-part="0.0"]')).toHaveClass(/danced/)
  await expect(page.locator('[data-part="0.1"]')).not.toHaveClass(/danced/)
  await expect(page.locator('#header')).toContainText('In and Around')

  // A new name for the move goes for the dance too, and it can't be deleted as long as it's in there
  await page.getByRole('link', { name: 'Edit In and Around' }).click()
  await expect(page.locator('#made-delete')).toBeDisabled()
  await call(page, 'fullChain')
  await expect(page.locator('#made-note')).toHaveText('There already is a move called fullChain')
  await call(page, 'Round and Back')
  await page.getByRole('link', { name: 'Dance Builder' }).click()
  await expect(steps(page)).toHaveText(['Round and Back', 'seeSaw'])
  expect(problems).toEqual([])
})

test('makes a dance out of figures', async ({ page }) => {
  await page.goto('/dance-builder.html')
  await figures(page).first().fill('Opening')
  // Straight from typing to clicking something else
  await add(page, 'advanceAndRetire')
  await expect(page.locator('#adding-to')).toHaveText('Click a move to add it to Opening')
  await press(page, 'Add figure')
  await page.keyboard.type('Middle')
  await add(page, 'fullChain')
  await add(page, 'seeSaw')
  expect(await figureNames(page)).toEqual(['Opening', 'Middle'])
  await expect(steps(page)).toHaveText(['advanceAndRetire', 'fullChain', 'seeSaw'])

  await press(page, 'Move seeSaw up')
  await expect(steps(page)).toHaveText(['advanceAndRetire', 'seeSaw', 'fullChain'])
  await press(page, 'Move seeSaw up')
  await expect(page.locator('[data-part="0"] li[data-part]')).toHaveCount(2)
  await page.locator('[data-part="1.0"]').dragTo(page.locator('[data-part="0.0"]'))
  await expect(steps(page)).toHaveText(['fullChain', 'advanceAndRetire', 'seeSaw'])
  await expect(page.locator('[data-part="1"]')).toContainText('No moves yet')

  await press(page, 'Copy Opening')
  await press(page, 'Remove Middle')
  expect(await figureNames(page)).toEqual(['Opening', 'Opening'])
  await expect(steps(page)).toHaveCount(6)
  await press(page, 'Undo')
  expect(await figureNames(page)).toEqual(['Opening', 'Opening', 'Middle'])
  await press(page, 'Undo')
  await expect(steps(page)).toHaveCount(3)
  await page.getByRole('button', { name: 'Remove seeSaw' }).click()
  await expect(steps(page)).toHaveText(['fullChain', 'advanceAndRetire'])

  // Another one, and back
  await press(page, 'New')
  await expect(steps(page)).toHaveCount(0)
  await add(page, 'seeSaw')
  await expect(page.locator('#dance-title')).toHaveText('My dance 2')
  page.once('dialog', (dialog) => dialog.accept())
  await press(page, 'Delete')
  await expect(page.locator('#dance-title')).toHaveText('My dance')
  await expect(steps(page)).toHaveText(['fullChain', 'advanceAndRetire'])
})

test('leaves out what needs another formation, and says what goes wrong', async ({ page }) => {
  await page.goto('/move-builder.html')
  await expect(libraryMove(page, 'heyes')).toBeDisabled()
  await expect(libraryMove(page, 'heyes')).toHaveAttribute('title', 'Only in TWO_FACING_TWO')
  await add(page, 'topsAdvanceAndRetire')
  await add(page, 'quarterCircleLeft')
  await expect(info(page)).toHaveText('6 bars · 8 dancers not at home at the end')
  await add(page, 'sidesDanceAround')
  await page.locator('#formation').selectOption('THREE_FACING_THREE')
  await expect(info(page)).toHaveText('None of this can be danced in this formation')
  await page.locator('#formation').selectOption('TWO_FACING_TWO')
  await expect(page.locator('#dance-parts .unsupported').first()).toContainText('Only in')
  await expect(info(page)).toContainText('left out')
  await press(page, 'Undo')
  await page.locator('#formation').selectOption('EIGHT_HAND_SQUARE')
  await expect(libraryMove(page, 'heyes')).toBeDisabled()

  await press(page, 'Add a move at the same time as topsAdvanceAndRetire')
  await add(page, 'advanceAndRetire')
  await expect(info(page)).toContainText('4 warnings')
  const warnings = page.locator('#dance-warnings')
  await expect(warnings).toContainText('first-top-lead has two places to go to at the same time')
  // They stay until it's fixed, wherever you dance from
  await steps(page).last().click()
  await expect(warnings).toContainText('first-top-lead')
  await press(page, 'Remove advanceAndRetire from topsAdvanceAndRetire + advanceAndRetire')
  await expect(info(page)).not.toContainText('warning')
  await expect(warnings).toBeHidden()
})

test('finds moves by typing, and adds the first one', async ({ page }) => {
  await page.goto('/move-builder.html')
  await page.locator('#explorer-search').fill('seesaw')
  await expect(page.locator('#move-list button:visible')).toHaveText(['seeSaw'])
  await page.locator('#explorer-search').press('Enter')
  await expect(steps(page)).toHaveText(['seeSaw'])
})

test('shares a dance, and says so when a link is broken', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/dance-builder.html')
  await add(page, 'seeSaw')
  await press(page, 'Share')
  await expect(page.locator('#made-share')).toHaveText('Copied!')
  const link = await page.evaluate(() => navigator.clipboard.readText())
  // Opening your own doesn't make another one
  await page.goto(link)
  await expect(steps(page)).toHaveText(['seeSaw'])
  await expect(page).toHaveURL(/dance=My\+dance$/)
  await expect(page.locator('#made-choice option')).toHaveCount(1)
  await page.goto('/dance-builder.html?made=nonsense')
  await expect(page.locator('#made-note')).toHaveText("That link doesn't work")
  await expect(steps(page)).toHaveText(['seeSaw'])
})

test('keeps up with a builder in another tab', async ({ page, context }) => {
  await page.goto('/dance-builder.html')
  const other = await context.newPage()
  await other.goto('/move-builder.html')
  await add(other, 'seeSaw')
  await add(page, 'My move')
  await expect(steps(page)).toHaveText(['My move'])
  await call(other, 'Better')
  await expect(steps(page)).toHaveText(['Better'])
})

test('has room for everything on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await page.goto('/dance-builder.html')
  await add(page, 'seeSaw')
  await add(page, 'fullChain')
  await page.locator('#made-submit').scrollIntoViewIfNeeded()
  await expect(steps(page).last()).toBeInViewport()
  await expect(page.locator('#made-choice')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
