import { DancerLayouts, Directions, Positions, Relationships } from '../../enums'
import { positionManager } from './positions'
import { forwardOffset, headingBetween } from './turn'
import { getDanceMaster } from './registry'
import type { Dancer, Direction, Formation, Point, Position, Relationship } from '../../types'

export const SPOT_TOLERANCE = 2

/** The spot a dancer is on, or their own one if they are wandering about */
export function spotOf(dancer: Dancer): Position {
  return dancer.currentNamedPosition === Positions.OUT_OF_POSITION ? dancer.role : dancer.currentNamedPosition
}

/** The spot at a point on the floor, if there is one */
export function spotAt(formation: Formation, point: Point): Position | undefined {
  return DancerLayouts[formation].find((name) => {
    const { x, y } = positionManager.get(formation, name)
    return Math.hypot(point.x - x, point.y - y) <= SPOT_TOLERANCE
  })
}

/** Whoever is on a spot right now */
export function dancerOn(spot: Position): Dancer {
  const dancer = Object.values(getDanceMaster().state.dancers).find((d) => spotOf(d) === spot)
  if (!dancer) throw new Error(`nobody is on ${spot}`)
  return dancer
}

/**
 * A point on the floor as seen from a couple's place, facing the middle of the set. Both distances are from the middle
 * in full-size pixels: in a square your own couple is 200 behind it, and the couple on your right 200 to its right.
 */
export function pointSeenFrom(spot: Position, { ahead, right }: { ahead: number; right: number }): Point {
  const { setCenter, scaleFactor } = positionManager
  const { rotation } = positionManager.get(getDanceMaster().state.formation, spot)
  const forward = forwardOffset(rotation, ahead * scaleFactor)
  const sideways = forwardOffset(rotation + 90, right * scaleFactor)
  return { x: setCenter.x + forward.x + sideways.x, y: setCenter.y + forward.y + sideways.y }
}

/** How far a couple's place is behind the middle of the set, in full-size pixels */
export function homeDistance(spot: Position): number {
  const { setCenter, scaleFactor } = positionManager
  const { x, y, rotation } = positionManager.get(getDanceMaster().state.formation, spot)
  const forward = forwardOffset(rotation, 1)
  return ((setCenter.x - x) * forward.x + (setCenter.y - y) * forward.y) / scaleFactor
}

/** Which way it is from one spot to another */
export function headingToSpot(from: Position, to: Position): number {
  const { formation } = getDanceMaster().state
  return headingBetween(positionManager.get(formation, from), positionManager.get(formation, to))
}

/** Which way a dancer's own partner is, when either of them may be standing somewhere else in the set */
export function headingToOwnPartner(dancer: Dancer): number {
  const danceMaster = getDanceMaster()
  const partner = danceMaster.getPositionNameFromRelationship(dancer.role, Relationships.PARTNER)
  return headingToSpot(spotOf(dancer), spotOf(danceMaster.state.dancers[partner]))
}

/** The spot where a dancer's partner, corner or opposite belongs */
export function relatedSpot(dancer: Dancer, relationship: Relationship): Position {
  return getDanceMaster().getPositionNameFromRelationship(spotOf(dancer), relationship)
}

/** The same place in the couple across the set */
export const spotAcross = (dancer: Dancer): Position =>
  spotAfterQuarters(dancer, Directions.RIGHT, DancerLayouts[getDanceMaster().state.formation].length / 4)

/** The spot a dancer reaches by progressing around the set, one couple's place for every quarter */
export function spotAfterQuarters(dancer: Dancer, direction: Direction, quarters: number): Position {
  const danceMaster = getDanceMaster()
  let spot = spotOf(dancer)
  for (let i = 0; i < quarters; i++) spot = danceMaster.getNextPositionNameOfSameRole(direction, spot)
  return spot
}
