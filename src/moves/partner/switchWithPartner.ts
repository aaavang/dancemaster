import { Formations, Relationships, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import type { Dancer, Relationship } from '../../types'
import type { Action } from '../core/actions'

// Enough for the two dancers to clear each other
const BULGE = 0.27
const LEAST_PASSING_DISTANCE = 40

/**
 * Sidestep past someone into their place. Whoever goes to their right passes behind, and whoever goes to their
 * left passes in front.
 */
const sidestepPast = (dancer: Dancer, other: Relationship, beats: number): Action => {
  const { formation } = getDanceMaster().state
  const [from, to] = [spotOf(dancer), relatedSpot(dancer, other)].map((spot) => positionManager.get(formation, spot))
  const least = (LEAST_PASSING_DISTANCE * positionManager.scaleFactor) / Math.hypot(to.x - from.x, to.y - from.y)
  return walkTo(to, { beats, veer: Turns.RIGHT, bulge: Math.max(BULGE, least) })
}

export const switchWithPartner = (numBeats = 4): Promise<void> =>
  perform((dancer) => [sidestepPast(dancer, Relationships.PARTNER, numBeats)], { title: 'Switch With Partner' })

export const fastSwitchWithPartner = (): Promise<void> => switchWithPartner(2)

/** Around the corner of the set, so everyone turns on the way to keep facing the center */
export const switchWithCorner = (numBeats = 4): Promise<void> =>
  perform(
    (dancer) => {
      const { formation } = getDanceMaster().state
      const { rotation } = positionManager.get(formation, relatedSpot(dancer, Relationships.CORNER))
      return [
        together([sidestepPast(dancer, Relationships.CORNER, numBeats)], [face(rotation, { beats: numBeats })]),
      ]
    },
    { title: 'Switch With Corner' },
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
