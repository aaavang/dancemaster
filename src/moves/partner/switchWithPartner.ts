import { Formations, Relationships, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { bulgeOf } from '../core/floor'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import { headingBetween, shortestTurn } from '../core/turn'
import { updateTurnedAround } from '../core/turnedAround'
import { placesWith } from '../core/whereabouts'
import type { Dancer, Relationship } from '../../types'
import type { Action } from '../core/actions'

// Enough for the two dancers to clear each other
const BULGE = 0.27
const LEAST_PASSING_DISTANCE = 40
const FACING_CENTER_DEGREES = 45
// In full-size pixels, for two couples who all go across the set at once. The ones who pass on the side of the middle have
// each other beside them.
const ACROSS_OUTSIDE = 48
const ACROSS_INSIDE = 36

/**
 * Sidestep past someone into their place. Whoever goes to their right passes behind, and whoever goes to their
 * left passes in front.
 */
const sidestepPast = (dancer: Dancer, other: Relationship, beats: number): Action => {
  const { own, others } = placesWith(dancer, other)
  const least = bulgeOf(LEAST_PASSING_DISTANCE, own, others)
  return walkTo(others, { beats, veer: Turns.RIGHT, bulge: Math.max(BULGE, least) })
}

export const switchWithPartner = (numBeats = 4): Promise<void> =>
  perform((dancer) => [sidestepPast(dancer, Relationships.PARTNER, numBeats)], {
    title: 'Switch With Partner',
    endsOn: (dancer) => relatedSpot(dancer, Relationships.PARTNER),
  })

export const fastSwitchWithPartner = (): Promise<void> => switchWithPartner(2)

/** With only two couples, your corner is across the set. Whoever goes to their right passes behind here too. */
const sidestepAcross = (dancer: Dancer, beats: number): Action => {
  const { own: from, others: to } = placesWith(dancer, Relationships.CORNER)
  const middle = shortestTurn(headingBetween(from, to), headingBetween(from, positionManager.setCenter))
  const curve = middle.turn === Turns.RIGHT ? ACROSS_INSIDE : ACROSS_OUTSIDE
  return walkTo(to, { beats, veer: Turns.RIGHT, bulge: bulgeOf(curve, from, to) })
}

/**
 * Sidestep past your corner into their place. Dancers who look at the centre turn on the way to keep looking at it, and
 * those who have turned to look somewhere else, such as at their partner, keep facing the way they do.
 */
export const switchWithCorner = (numBeats = 4): Promise<void> =>
  perform(
    (dancer) => {
      const { formation } = getDanceMaster().state
      const here = positionManager.get(formation, spotOf(dancer))
      const there = positionManager.get(formation, relatedSpot(dancer, Relationships.CORNER))
      const walk = formation === Formations.TWO_FACING_TWO
        ? sidestepAcross(dancer, numBeats)
        : sidestepPast(dancer, Relationships.CORNER, numBeats)
      const looksIn = shortestTurn(dancer.arrowAngle, here.rotation).degrees < FACING_CENTER_DEGREES
      return looksIn ? [together([walk], [face(there.rotation, { beats: numBeats })])] : [walk]
    },
    {
      title: 'Switch With Corner',
      endsOn: (dancer) => relatedSpot(dancer, Relationships.CORNER),
      onFinish: updateTurnedAround,
    },
  )

declareFormation([switchWithPartner, fastSwitchWithPartner], ...PARTNERS_SIDE_BY_SIDE)
declareFormation(
  [switchWithCorner],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.TWO_COUPLE_LINES,
  Formations.ALTERNATING_LINES,
  Formations.THREE_COUPLE_RING,
  Formations.SIX_COUPLE_RING,
  Formations.EIGHT_COUPLE_RING,
)
