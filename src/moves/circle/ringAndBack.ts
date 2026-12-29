import { StepDirections, Turns } from '../../enums'
import { circleInRing, drift, joinRing, placeOf } from '../core/floor'
import { oppositeTurn } from '../core/turn'
import { twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Ring } from '../core/floor'
import type { Dancer, LeftOrRight } from '../../types'

/**
 * Join hands in a ring, sidestep one way with two threes, and back again. Everyone falls back to their places on the
 * last threes. `heading` is this dancer's place in the ring.
 */
export const ringAndBackSteps = (
  dancer: Dancer,
  ring: Ring,
  heading: number,
  { first, degrees }: { first: LeftOrRight; degrees: number },
): Action[] => {
  // Going to your left takes you clockwise around the ring
  const around = first === StepDirections.LEFT ? Turns.RIGHT : Turns.LEFT
  const home = placeOf(dancer)
  return [
    joinRing(ring, heading, { beats: 1 }),
    circleInRing(ring, around, degrees, 3),
    ...twoThreesSteps(first),
    circleInRing(ring, oppositeTurn(around), degrees, 4),
    ...twoThreesSteps(first).slice(0, 2),
    drift([home], home.rotation, 2),
  ]
}
