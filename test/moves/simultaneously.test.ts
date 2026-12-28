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
const sidesteps = M.simultaneously(M.leadsSidestepOneWayLeft, M.followsSidestepOneWayRight)

describe('simultaneously', () => {
  it.each<[string, MoveFunction, number]>([
    ['moves of the same length', sidesteps, 4],
    ['longer moves', M.simultaneously(M.leadsFastInnerCircleLeft, M.followsFastInnerCircleLeft), 8],
    ['a quick adjustment next to a counted move', M.simultaneously(M.followsFaceCenter, M.leadsInnerQuarterCircleLeft), 4],
    ['only quick adjustments', M.simultaneously(M.followsFaceCenter, M.leadsFaceCenter), 0],
    ['one inside another', M.simultaneously(sidesteps, M.followsFaceCenter), 4],
  ])('counts the beats of %s once', async (_, move, beats) => {
    expect(await countBeats(move)).toBe(beats)
  })

  it('lets later moves count their own beats again', async () => {
    await countBeats(sidesteps)
    expect(await countBeats(M.advanceAndRetire)).toBe(8)
  })

  it('warns when the moves are different lengths, and counts the longest', async () => {
    const uneven = M.simultaneously(M.leadsInnerQuarterCircleLeft, M.followsFastInnerCircleLeft)
    const warnings = await collectWarnings(setUpDance(Formations.EIGHT_HAND_SQUARE), [uneven])
    expect(warnings).toEqual([{
      kind: WarningKinds.UNEVEN_BEATS,
      message: 'leadsInnerQuarterCircleLeft + followsFastInnerCircleLeft: should all take the same number of beats, '
        + 'but leadsInnerQuarterCircleLeft takes 4 and followsFastInnerCircleLeft takes 8',
    }])
    expect(await countBeats(uneven)).toBe(8)
  })
})
