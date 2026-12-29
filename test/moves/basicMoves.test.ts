import { describe, it, expect } from 'vitest'
import { collectWarnings, measureRotation, play, setUpDance } from '../helpers/danceFloor'
import { Formations, Positions } from '../../src/enums'
import * as M from '../../src/moves'
import type { MoveFunction } from '../../src/types'

const { EIGHT_HAND_SQUARE, TWO_FACING_TWO } = Formations
const LEAD = Positions.FIRST_TOP_LEAD

const beatsOf = async (move: MoveFunction) => {
  const dm = setUpDance(EIGHT_HAND_SQUARE)
  const before = M.getBeatsCounted()
  await play(dm.performMove(move))
  return M.getBeatsCounted() - before
}

describe('basic moves to put dances together from', () => {
  it.each<[string, MoveFunction, number]>([
    ['a single three', M.singleThreeToTheRight, 2],
    ['a quarter turn', M.quarterTurnLeft, 2],
    ['standing still', M.standStill, 2],
    ['advancing', M.advance, 4],
    ['retiring', M.retire, 4],
  ])('counts the beats of %s', async (_, move, beats) => {
    expect(await beatsOf(move)).toBe(beats)
  })

  it('dances a single three in place, starting to either side', async () => {
    for (const [move, side] of [[M.singleThreeToTheRight, -1], [M.singleThreeToTheLeft, 1]] as const) {
      const dm = setUpDance(EIGHT_HAND_SQUARE)
      const dancer = dm.state.dancers[LEAD]
      let furthest = 0
      await play(dm.performMove(move), () => {
        const { x } = dancer.getTranslation()
        if (Math.abs(x) > Math.abs(furthest)) furthest = x
      })
      // This lead looks down the screen, so their right is to the left on it
      expect(furthest * side).toBeGreaterThan(8)
      expect(dancer.getTranslation().x).toBeCloseTo(0)
    }
  })

  it('turns everyone a quarter of the way to the right or left', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    expect(new Set(Object.values(await measureRotation(dm, M.quarterTurnRight)))).toEqual(new Set([90]))
    expect(new Set(Object.values(await measureRotation(dm, M.quarterTurnLeft)))).toEqual(new Set([-90]))
  })

  it('knows that two quarter turns are half way around', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const lead = dm.state.dancers[LEAD]
    await play(dm.performMove(M.quarterTurnRight))
    expect(lead.turnedAround).toBe(false)
    await play(dm.performMove(M.quarterTurnRight))
    expect(lead.turnedAround).toBe(true)
    await play(dm.performMove(M.faceCenter))
    expect(lead.turnedAround).toBe(false)
    await play(dm.performMove(M.faceAwayFromCenter))
    expect(lead.turnedAround).toBe(true)
  })

  it('goes sideways with the couples after a quarter turn', async () => {
    const dm = setUpDance(TWO_FACING_TWO)
    await play(dm.performMove(M.quarterTurnRight))
    const before = dm.state.dancers[LEAD].getTranslation()
    await play(dm.performMove(M.advance))
    const after = dm.state.dancers[LEAD].getTranslation()
    expect(after.x - before.x).toBeCloseTo(-M.ADVANCE_DISTANCE)
    expect(after.y - before.y).toBeCloseTo(0)
  })

  it('comes home by advancing, dancing in place and retiring, without warnings', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    expect(await collectWarnings(dm, [
      M.advance, M.singleThreeToTheRight, M.singleThreeToTheLeft, M.retire, M.standStill, M.quarterHouseRight,
    ])).toEqual([])
  })

  it('turns a partner or corner by either hand', async () => {
    const net = async (move: MoveFunction) => (await measureRotation(setUpDance(EIGHT_HAND_SQUARE), move))[LEAD]
    expect(await net(M.turnPartnerOnceByTheRight)).toBe(360)
    expect(await net(M.turnPartnerOnceByTheLeft)).toBe(-360)
    // These end facing your partner, who is a quarter of the way around to this lead's right
    expect(await net(M.turnCornerOnceByTheRight)).toBe(90)
    expect(await net(M.turnCornerOnceByTheLeft)).toBe(-270)
  })
})
