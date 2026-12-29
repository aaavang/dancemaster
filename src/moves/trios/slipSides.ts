import { Formations, StepDirections, Turns } from '../../enums'
import { face, together, travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { drift, placeOf } from '../core/floor'
import { headingBetween } from '../core/turn'
import { oppositeSide, twoThreesSteps } from '../steps/shared'
import { TRIO_DISTANCE, TRIO_SPACING, bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight } from '../../types'

// In full-size pixels: how far from the middle of the set the two go, and how close they hold hands
const IN_DISTANCE = 45
const HAND_IN_HAND = 86

/**
 * The middle dancer and the one on this side take hands, face to face, and sidestep in to the centre and back.
 * Meanwhile the other one sidesteps along the line to where the middle one was, and back.
 */
const slipSides = (side: LeftOrRight): Promise<void> =>
  performParts(bothTrios().flatMap(({ left, center, right, at }): [Dancer, Action[]][] => {
    const sign = side === Turns.RIGHT ? 1 : -1
    const [partner, other] = side === Turns.RIGHT ? [right, left] : [left, right]
    const inAndBack = (dancer: Dancer, x: number, facing: Dancer, sideways: LeftOrRight): [Dancer, Action[]] => {
      const home = placeOf(dancer)
      const threes = twoThreesSteps(sideways)
      return [dancer, [
        together(
          [travel([at(-IN_DISTANCE - 30, x), at(-IN_DISTANCE, x)], { beats: 4, keepFacing: true })],
          [face(headingBetween(home, placeOf(facing)), { beats: 1 })],
        ),
        ...threes,
        travel([at(-TRIO_DISTANCE, x)], { beats: 4, keepFacing: true }),
        ...threes.slice(0, 2),
        drift([home], home.rotation, 2),
      ]]
    }
    const [centerX, partnerX] = [sign * 35, sign * (35 + HAND_IN_HAND)]
    const otherHome = placeOf(other)
    const otherThrees = twoThreesSteps(side)
    return [
      // Facing the one on your right, the centre is on your left
      inAndBack(center, centerX, partner, oppositeSide(side)),
      inAndBack(partner, partnerX, center, side),
      [other, [
        travel([at(-TRIO_DISTANCE - 10, -sign * 0.1 * TRIO_SPACING)], { beats: 4, keepFacing: true }),
        ...otherThrees,
        travel([otherHome], { beats: 4, keepFacing: true }),
        ...otherThrees,
      ]],
    ]
  }), { title: `Slip Sides on the ${side}` })

export const slipSidesOnTheRight = () => slipSides(StepDirections.RIGHT)
export const slipSidesOnTheLeft = () => slipSides(StepDirections.LEFT)

declareFormation([slipSidesOnTheRight, slipSidesOnTheLeft], Formations.THREE_FACING_THREE)
