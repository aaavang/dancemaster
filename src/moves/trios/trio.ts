import { Positions } from '../../enums'
import { floorPoint, placeOf } from '../core/floor'
import { dancerOn } from '../core/spots'
import type { Dancer, Point } from '../../types'

/** How far the middle dancer of a trio stands from the others, and the trio from the middle of the set */
export const TRIO_SPACING = 155
export const TRIO_DISTANCE = 150

/** Three dancers in a line, facing three others. Left and right are their own. */
export interface Trio {
  left: Dancer
  center: Dancer
  right: Dancer
  /**
   * A point in full-size pixels from the middle of the set, as they see it from their places. They stand at `ahead`
   * -150, with the left one at `right` -155 and the right one at 155.
   */
  at: (ahead: number, right: number) => Point
  /** A heading this many degrees clockwise from looking straight ahead */
  heading: (degrees: number) => number
}

const trioAt = (left: Dancer, center: Dancer, right: Dancer): Trio => {
  const { rotation } = placeOf(center)
  // Straight ahead is down the screen for the trio at the top
  const down = rotation === 0 ? 1 : -1
  return {
    left,
    center,
    right,
    at: (ahead, toTheRight) => floorPoint(-down * toTheRight, down * ahead),
    heading: (degrees) => rotation + degrees,
  }
}

/** Both trios, by who is in their places now */
export const bothTrios = (): [Trio, Trio] => [
  trioAt(dancerOn(Positions.TOP_LEFT), dancerOn(Positions.TOP_CENTER), dancerOn(Positions.TOP_RIGHT)),
  trioAt(dancerOn(Positions.BOTTOM_LEFT), dancerOn(Positions.BOTTOM_CENTER), dancerOn(Positions.BOTTOM_RIGHT)),
]
