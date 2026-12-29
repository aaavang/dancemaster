import { Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { together, travel, turn } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { floorPoint } from '../core/floor'
import { twoThreesSteps } from '../steps/shared'
import { TRIO_DISTANCE, TRIO_SPACING, bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer, Point } from '../../types'

const NUM_SIDES = 4
// How far dancers on the same side of the square keep from its edge as they pass, as a part of half its size
const [BEHIND, IN_FRONT] = [0.27, 0.27]

/**
 * The outside dancers sidestep around the four sides of a square, the left ones to the right behind the others. The
 * middle dancers go to the right as well, from the middle of one side to the next, cutting across the corners.
 */
export const squareAndDiamond = (): Promise<void> =>
  performParts(bothTrios().flatMap(({ left, center, right, heading }): [Dancer, Action[]][] => {
    const startsAtTheTop = heading(0) % 360 === 0
    /** A point as seen from the middle of one side, facing in. The corners are at `ahead` -1 and `toTheRight` 1 or -1. */
    const from = (side: number) => (ahead: number, toTheRight: number): Point => {
      // Sides go to the right, which is anticlockwise
      const quarters = (((side + (startsAtTheTop ? 2 : 0)) % 4) + 4) % 4
      const [x, y] = [[toTheRight, -ahead], [-ahead, -toTheRight], [-toTheRight, ahead], [ahead, toTheRight]][quarters]
      return floorPoint(x * TRIO_SPACING, y * TRIO_DISTANCE)
    }
    const allSides = (dance: (side: number) => Action[]) => Array.from({ length: NUM_SIDES }, (_, i) => dance(i)).flat()
    const threes = (side: typeof StepDirections.LEFT | typeof StepDirections.RIGHT) =>
      together(twoThreesSteps(side), [
        turn(side === StepDirections.RIGHT ? Turns.LEFT : Turns.RIGHT, 90, { beats: 2 }),
      ])

    return [
      [left, allSides((i) => {
        const at = from(i)
        return [
          travel([at(-1 - BEHIND, -0.5), at(-1 - BEHIND, 0.5), at(-1, 1)], { beats: 4, keepFacing: true }),
          threes(StepDirections.RIGHT),
        ]
      })],
      [right, allSides((i) => {
        const at = from(-i)
        return [
          travel([at(-1 + IN_FRONT, 0.5), at(-1 + IN_FRONT, -0.5), at(-1, -1)], { beats: 4, keepFacing: true }),
          threes(StepDirections.LEFT),
        ]
      })],
      [center, allSides((i) => {
        const at = from(i)
        return [
          // Get out of the way before the one on the right comes past
          travel([at(-0.33, 0.1), at(-0.14, 0.45), at(-0.04, 0.75), at(0, 1)], {
            beats: 4,
            keepFacing: true,
            sameTimeEach: true,
          }),
          threes(StepDirections.RIGHT),
        ]
      })],
    ]
  }), { title: 'Square and Diamond' })

declareTraits([squareAndDiamond], MoveTraits.SPINS)
declareFormation([squareAndDiamond], Formations.THREE_FACING_THREE)
