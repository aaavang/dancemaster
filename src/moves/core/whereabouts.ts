import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import { SPOT_TOLERANCE, relatedSpot, spotOf } from './spots'
import { headingBetween } from './turn'
import type { Dancer, Point, Pose, Position, Relationship } from '../../types'

/** Where a dancer is on the floor right now, and which way they face */
export function poseOf(dancer: Dancer): Pose {
  const home = positionManager.get(getDanceMaster().state.formation, dancer.role)
  const translation = dancer.getTranslation()
  return { x: home.x + translation.x, y: home.y + translation.y, rotation: dancer.arrowAngle }
}

export const distanceBetween = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y)

const placeOfSpot = (spot: Position): Pose => positionManager.get(getDanceMaster().state.formation, spot)

const whoeverIsOn = (spot: Position): Dancer | undefined =>
  Object.values(getDanceMaster().state.dancers).find((dancer) => spotOf(dancer) === spot)

/** Where a dancer's partner or corner really is, or their place if nobody has taken it */
export function whereIs(dancer: Dancer, relationship: Relationship): Point {
  const spot = relatedSpot(dancer, relationship)
  const other = whoeverIsOn(spot)
  return other ? poseOf(other) : placeOfSpot(spot)
}

/**
 * Where two dancers belong while they turn each other or swap: this dancer's own place, and the other one's. That's in
 * the formation, unless both of them have left it, such as by advancing. Then it's wherever the two of them are now.
 */
export function placesWith(dancer: Dancer, relationship: Relationship): { own: Point; others: Point } {
  const [ownSpot, otherSpot] = [spotOf(dancer), relatedSpot(dancer, relationship)]
  const places = { own: placeOfSpot(ownSpot), others: placeOfSpot(otherSpot) }
  const other = whoeverIsOn(otherSpot)
  if (!other) return places
  const now = { own: poseOf(dancer), others: poseOf(other) }
  const haveLeft =
    distanceBetween(now.own, places.own) > SPOT_TOLERANCE && distanceBetween(now.others, places.others) > SPOT_TOLERANCE
  return haveLeft ? now : places
}

/** Which way a dancer's partner or corner is, from wherever the two of them are */
export const headingTo = (dancer: Dancer, relationship: Relationship): number =>
  headingBetween(poseOf(dancer), whereIs(dancer, relationship))
