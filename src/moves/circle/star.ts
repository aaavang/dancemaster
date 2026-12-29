import { Turns } from '../../enums'
import { orbit, travel, turn } from '../core/actions'
import { drift, evenRing, placeInRing, placeOf } from '../core/floor'
import { oppositeTurn } from '../core/turn'
import type { Action } from '../core/actions'
import type { Ring } from '../core/floor'
import type { Dancer, LeftOrRight } from '../../types'

const DEGREES_AROUND = 270

/**
 * Some dancers put one hand in the middle, dance around, and go back with the other hand to their places, or to `endAt`, in 8 bars.
 * Any number can do it. With two, it's a turn by the hand or arm.
 */
export const starAndBack = (dancers: Dancer[], ring: Ring, firstHand: LeftOrRight, endAt = placeOf): [Dancer, Action[]][] => {
  const headings = evenRing(dancers, ring.middle)
  // Dancing with your right hand in the middle takes you clockwise
  const signed = (degrees: number) => (firstHand === Turns.RIGHT ? degrees : -degrees)
  return dancers.map((dancer) => {
    const heading = headings.get(dancer)! + signed(45)
    const end = endAt(dancer)
    return [dancer, [
      travel([placeInRing(ring, heading)], { beats: 2, endFacing: heading + signed(90) }),
      orbit(ring.middle, firstHand, DEGREES_AROUND, { beats: 5 }),
      // Turn in towards the middle to change hands
      turn(firstHand, 180, { beats: 2 }),
      orbit(ring.middle, oppositeTurn(firstHand), DEGREES_AROUND, { beats: 5 }),
      drift([end], end.rotation, 2),
    ]]
  })
}
