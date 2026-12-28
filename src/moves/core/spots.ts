import { DancerLayouts, Positions } from '../../enums'
import { positionManager } from './positions'
import type { Dancer, DanceMasterInstance, Direction, Formation, Point, Position, Relationship } from '../../types'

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

/** The spot where a dancer's partner, corner or opposite belongs */
export function relatedSpot(danceMaster: DanceMasterInstance, dancer: Dancer, relationship: Relationship): Position {
  return danceMaster.getPositionNameFromRelationship(spotOf(dancer), relationship)
}

/** The spot a dancer reaches by progressing around the set, one couple's place for every quarter */
export function spotAfterQuarters(
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  direction: Direction,
  quarters: number,
): Position {
  let spot = spotOf(dancer)
  for (let i = 0; i < quarters; i++) spot = danceMaster.getNextPositionNameOfSameRole(direction, spot)
  return spot
}
