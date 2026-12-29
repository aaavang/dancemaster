import { orbit, travel } from './actions'
import { NUMBERED_COUPLES } from './places'
import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import { forwardOffset, headingBetween } from './turn'
import type { Action } from './actions'
import type { Dancer, LeftOrRight, Point, Pose } from '../../types'

/** A point on the floor as seen on screen, in full-size pixels right of and below the middle of the set */
export const floorPoint = (x: number, y: number): Point => {
  const { setCenter, scaleFactor } = positionManager
  return { x: setCenter.x + x * scaleFactor, y: setCenter.y + y * scaleFactor }
}

/** The two dancers who started as this couple, in a formation that numbers them */
export const numberedCouple = (number: number): { lead: Dancer; follow: Dancer } => {
  const { dancers } = getDanceMaster().state
  const [lead, follow] = NUMBERED_COUPLES[number - 1]
  return { lead: dancers[lead], follow: dancers[follow] }
}

/** Where a dancer started, and which way they faced */
export const homeOf = (dancer: Dancer): Pose => positionManager.get(getDanceMaster().state.formation, dancer.role)

/** A small ring somewhere on the floor */
export interface Ring {
  middle: Point
  /** In full-size pixels */
  radius: number
}

/** The place in a ring at a heading from its middle: 0 is below it on screen, and 90 to the left */
export const placeInRing = ({ middle, radius }: Ring, heading: number): Point => {
  const offset = forwardOffset(heading, radius * positionManager.scaleFactor)
  return { x: middle.x + offset.x, y: middle.y + offset.y }
}

/** Dance through some points to a place in a ring, and finish facing its middle */
export const joinRing = (ring: Ring, heading: number, { beats, via = [] }: { beats: number; via?: Point[] }): Action => {
  const place = placeInRing(ring, heading)
  return travel([...via, place], { beats, endFacing: headingBetween(place, ring.middle) })
}

/** Around with the others in a ring, all facing in. Turning RIGHT is clockwise, which takes you to your left. */
export const circleInRing = ({ middle }: Ring, direction: LeftOrRight, degrees: number, beats: number): Action =>
  orbit(middle, direction, degrees, { beats })
