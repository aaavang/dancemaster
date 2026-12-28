import { Relationships, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'
import type { Dancer, Relationship } from '../../types'
import type { Action } from '../core/actions'

// Enough for the two dancers to clear each other
const BULGE = 0.27

/**
 * Sidestep past someone into their place. Whoever goes to their right passes behind, and whoever goes to their
 * left passes in front.
 */
const sidestepPast = (dancer: Dancer, other: Relationship, beats: number): Action => {
  const place = positionManager.get(getDanceMaster().state.formation, relatedSpot(dancer, other))
  return walkTo(place, { beats, veer: Turns.RIGHT, bulge: BULGE })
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
