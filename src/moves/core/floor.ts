import { face, orbit, together, travel } from './actions'
import { NUMBERED_COUPLES } from './places'
import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import { dancerOn, spotOf } from './spots'
import { forwardOffset, headingBetween, normalizeHeading } from './turn'
import type { Action } from './actions'
import type { Dancer, LeftOrRight, Point, Pose } from '../../types'

/** A point on the floor as seen on screen, in full-size pixels right of and below the middle of the set */
export const floorPoint = (x: number, y: number): Point => {
  const { setCenter, scaleFactor } = positionManager
  return { x: setCenter.x + x * scaleFactor, y: setCenter.y + y * scaleFactor }
}

/** The couple who are in this couple's place now, in a formation that numbers them */
export const coupleAt = (number: number): { lead: Dancer; follow: Dancer } => {
  const [lead, follow] = NUMBERED_COUPLES[number - 1]
  return { lead: dancerOn(lead), follow: dancerOn(follow) }
}

/** A dancer's place in the formation, and which way they face there */
export const placeOf = (dancer: Dancer): Pose => positionManager.get(getDanceMaster().state.formation, spotOf(dancer))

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

/** Move somewhere without looking where you are going, while turning the shortest way to a heading */
export const drift = (points: Point[], heading: number, beats: number): Action =>
  together([travel(points, { beats, keepFacing: true })], [face(heading, { beats })])

/** Dance through some points to a place in a ring, and finish facing its middle */
export const joinRing = (ring: Ring, heading: number, { beats, via = [] }: { beats: number; via?: Point[] }): Action => {
  const place = placeInRing(ring, heading)
  const inward = headingBetween(place, ring.middle)
  return via.length > 0 ? travel([...via, place], { beats, endFacing: inward }) : drift([place], inward, beats)
}

/** Around with the others in a ring, all facing in. Turning RIGHT is clockwise, which takes you to your left. */
export const circleInRing = ({ middle }: Ring, direction: LeftOrRight, degrees: number, beats: number): Action =>
  orbit(middle, direction, degrees, { beats })

/**
 * Some dancers form a ring, evenly spaced and in the order they already stand around its middle. This is each one's
 * heading from the middle.
 */
export const evenRing = (dancers: Dancer[], middle: Point): Map<Dancer, number> => {
  const degreesApart = 360 / dancers.length
  const around = dancers
    .map((dancer) => ({ dancer, heading: normalizeHeading(headingBetween(middle, placeOf(dancer))) }))
    .sort((a, b) => a.heading - b.heading)
  // Turn the whole ring so that nobody has far to go
  const offsets = around.map(({ heading }, i) => heading - i * degreesApart)
  const start = offsets.reduce((sum, offset) => sum + offset, 0) / offsets.length
  return new Map(around.map(({ dancer }, i) => [dancer, start + i * degreesApart]))
}

/** The `bulge` for `walkTo` that curves this many full-size pixels away from the straight line, however long that is */
export const bulgeOf = (curve: number, from: Point, to: Point): number =>
  (curve * positionManager.scaleFactor) / Math.hypot(to.x - from.x, to.y - from.y)
