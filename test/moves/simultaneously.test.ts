import { describe, it, expect, vi } from 'vitest'
import { collectWarnings, play, setUpDance } from '../helpers/danceFloor'
import { Formations, WarningKinds } from '../../src/enums'
import { headerManager } from '../../src/header'
import * as M from '../../src/moves'
import type { MoveFunction } from '../../src/types'

const countBeats = async (move: MoveFunction) => {
  const tick = vi.spyOn(headerManager, 'tick')
  try {
    await play(setUpDance(Formations.EIGHT_HAND_SQUARE).performMove(move))
    return tick.mock.calls.length
  } finally {
    tick.mockRestore()
  }
}
/** Every title that is on screen at some point during a move */
const titlesShown = async (move: MoveFunction) => {
  const header = document.getElementById('header')!
  const titles = new Set<string>()
  await play(setUpDance(Formations.EIGHT_HAND_SQUARE).performMove(move), () => titles.add(header.innerHTML.replace(/ - \d$/, '')))
  return [...titles]
}
const sidesteps = M.simultaneously('Together', M.leadsSidestepOneWayLeft, M.followsSidestepOneWayRight)

describe('simultaneously', () => {
  it.each<[string, MoveFunction, number]>([
    ['moves of the same length', sidesteps, 4],
    ['longer moves', M.simultaneously('Together', M.leadsFastInnerCircleLeft, M.followsFastInnerCircleLeft), 8],
    ['a quick adjustment next to a counted move', M.simultaneously('Together', M.followsFaceCenter, M.leadsInnerQuarterCircleLeft), 4],
    ['only quick adjustments', M.simultaneously('Together', M.followsFaceCenter, M.leadsFaceCenter), 0],
    ['one inside another', M.simultaneously('Together', sidesteps, M.followsFaceCenter), 4],
  ])('counts the beats of %s once', async (_, move, beats) => {
    expect(await countBeats(move)).toBe(beats)
  })

  it('shows its own title, not those of the moves in it', async () => {
    const outer = M.simultaneously('Outer', M.simultaneously('Inner', M.leadsSidestepOneWayLeft), M.followsTwoThreesToTheRight)
    expect(await titlesShown(outer)).toEqual(['Outer'])
    // and the next move shows its own again
    expect(await titlesShown(M.advanceAndRetire)).toEqual(['Advance and Retire'])
  })

  it('lets later moves count their own beats again', async () => {
    await countBeats(sidesteps)
    expect(await countBeats(M.advanceAndRetire)).toBe(8)
  })

  it('warns when the moves are different lengths, and counts the longest', async () => {
    const uneven = M.simultaneously('Together', M.leadsInnerQuarterCircleLeft, M.followsFastInnerCircleLeft)
    const warnings = await collectWarnings(setUpDance(Formations.EIGHT_HAND_SQUARE), [uneven])
    expect(warnings).toEqual([{
      kind: WarningKinds.UNEVEN_BEATS,
      message: 'leadsInnerQuarterCircleLeft + followsFastInnerCircleLeft: should all take the same number of beats, '
        + 'but leadsInnerQuarterCircleLeft takes 4 and followsFastInnerCircleLeft takes 8',
    }])
    expect(await countBeats(uneven)).toBe(8)
  })
})
