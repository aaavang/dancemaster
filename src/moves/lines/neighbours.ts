import { Relationships } from '../../enums'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import type { Dancer, Point, Position } from '../../types'

/**
 * In lines of couples, the couples dance in pairs: the first with the second, the third with the fourth, and so on.
 * It goes by where they are now, so it changes as they progress. `skip` leaves out that many at the top of the lines.
 */
export interface Pairing {
  skip?: number
}

const coupleIndex = (dancer: Dancer): number => {
  const danceMaster = getDanceMaster()
  const spot = spotOf(dancer)
  const leadSpot = danceMaster.isLead(spot)
    ? spot
    : danceMaster.getPositionNameFromRelationship(spot, Relationships.PARTNER)
  return Number(leadSpot.split('-')[1]) - 1
}

/** Whether a dancer is in the higher couple of the two, nearer the top of the room */
export const isHigherCouple = (dancer: Dancer, { skip = 0 }: Pairing = {}): boolean =>
  (coupleIndex(dancer) - skip) % 2 === 0

/** The place in the couple that dances with a dancer's couple, on the same side as theirs would be */
export const spotInNeighbours = (dancer: Dancer, pairing: Pairing = {}): Position => {
  const change = isHigherCouple(dancer, pairing) ? 1 : -1
  return spotOf(dancer).replace(/\d/, (number) => String(Number(number) + change)) as Position
}

/** The point in the middle of two couples who dance together */
export const middleOfNeighbours = (dancer: Dancer, pairing: Pairing = {}): Point => {
  const danceMaster = getDanceMaster()
  const { formation } = danceMaster.state
  const here = positionManager.get(formation, spotOf(dancer))
  const partner = danceMaster.getPositionNameFromRelationship(spotOf(dancer), Relationships.PARTNER)
  const across = positionManager.get(formation, partner)
  const along = positionManager.get(formation, spotInNeighbours(dancer, pairing))
  return { x: (here.x + along.x) / 2, y: (here.y + across.y) / 2 }
}
