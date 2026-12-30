import { Formations, MoveTraits, Role, Turns } from '../../enums'
import { circleInRing, coupleAt, placeInRing, placeOf } from '../core/floor'
import { orbit, travel, turn } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { headingBetween, oppositeTurn } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import { headingInRing } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight } from '../../types'

const RADIUS = 130
const [DEGREES_GOING_IN, DEGREES_AROUND] = [25, 95]

/**
 * The leads or the follows dance around in a small ring, turn and dance back again, and turn their partner by the right
 * into their places.
 */
const innerRingAndTurn = (
  who: typeof Role.LEAD | typeof Role.FOLLOW,
  way: LeftOrRight,
  title: string,
): Promise<void> =>
  inParts(title, async (part) => {
    const ring = { middle: positionManager.setCenter, radius: RADIUS }
    const signed = (degrees: number) => (way === Turns.RIGHT ? degrees : -degrees)
    const numCouples = Object.keys(getDanceMaster().state.dancers).length / 2
    const couples = Array.from({ length: numCouples }, (_, i) => coupleAt(i + 1))
    await part('danceAroundAndBack', () => performParts(couples.map(({ lead, follow }): [Dancer, Action[]] => {
      const [dancer, partner] = who === Role.LEAD ? [lead, follow] : [follow, lead]
      const heading = headingInRing(dancer) + signed(DEGREES_GOING_IN)
      return [dancer, [
        travel([placeInRing(ring, heading)], { beats: 2, endFacing: heading + signed(90) }),
        circleInRing(ring, way, DEGREES_AROUND, 4),
        // Turn in towards the middle
        turn(way, 180, { beats: 2 }),
        orbit(ring.middle, oppositeTurn(way), DEGREES_AROUND, {
          beats: 4,
          endFacing: headingBetween(placeInRing(ring, heading), placeOf(partner)),
        }),
      ]]
    })))
    await part('turnPartnerIntoPlace', () => performParts(couples.flatMap(({ lead, follow }) =>
      ([[lead, follow], [follow, lead]] as const).map(([dancer, partner]): [Dancer, Action[]] => [dancer, [
        turnWith(dancer, partner, Turns.RIGHT, {
          beats: 4,
          degrees: 270,
          endAt: placeOf(dancer),
          otherEndAt: placeOf(partner),
          endFacing: placeOf(dancer).rotation,
        }),
      ]]),
    )))
  })

export const followsRingAndTurnPartner = () => innerRingAndTurn(Role.FOLLOW, Turns.RIGHT, 'Follows Around the Centre')
export const leadsRingAndTurnPartner = () => innerRingAndTurn(Role.LEAD, Turns.LEFT, 'Leads Around the Centre')

declareTraits([followsRingAndTurnPartner, leadsRingAndTurnPartner], MoveTraits.SPINS)
declareFormation([followsRingAndTurnPartner, leadsRingAndTurnPartner], Formations.SIX_COUPLE_RING)
