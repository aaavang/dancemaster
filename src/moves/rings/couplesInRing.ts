import { placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import { headingBetween } from '../core/turn'
import type { Dancer, Point } from '../../types'

export interface Couple {
  lead: Dancer
  follow: Dancer
}

/** The point halfway between a couple's places */
export const middleOf = ({ lead, follow }: Couple): Point => {
  const [a, b] = [placeOf(lead), placeOf(follow)]
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

/** The floor as seen from the middle of the set, looking out at a couple */
export interface CoupleView {
  /**
   * A point in full-size pixels from the middle of the set: `out` towards the couple, and `toFollow` across that, from
   * the lead's side to the follow's.
   */
  at: (out: number, toFollow: number) => Point
  /** How far out the couple's places are, and how far to either side */
  out: number
  side: number
}

export const viewOf = (couple: Couple): CoupleView => {
  const { setCenter, scaleFactor } = positionManager
  const middle = middleOf(couple)
  const follow = placeOf(couple.follow)
  const [out, side] = [
    Math.hypot(middle.x - setCenter.x, middle.y - setCenter.y),
    Math.hypot(follow.x - middle.x, follow.y - middle.y),
  ]
  const outward = { x: (middle.x - setCenter.x) / out, y: (middle.y - setCenter.y) / out }
  const across = { x: (follow.x - middle.x) / side, y: (follow.y - middle.y) / side }
  return {
    at: (o, f) => ({
      x: setCenter.x + (outward.x * o + across.x * f) * scaleFactor,
      y: setCenter.y + (outward.y * o + across.y * f) * scaleFactor,
    }),
    out: out / scaleFactor,
    side: side / scaleFactor,
  }
}

/** Someone's heading from the middle of the set, in their place */
export const headingInRing = (dancer: Dancer): number => headingBetween(positionManager.setCenter, placeOf(dancer))
