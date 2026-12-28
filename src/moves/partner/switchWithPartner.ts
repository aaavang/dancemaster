import { Relationships, Turns } from '../../enums'
import { walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'

// Enough for partners to clear each other
const BULGE = 0.27

/**
 * Sidestep past your partner into their place. Whoever goes to their right passes behind, and whoever goes to their
 * left passes in front.
 */
export const switchWithPartner = (numBeats = 4): Promise<void> =>
  perform(
    (dancer) => {
      const spot = relatedSpot(dancer, Relationships.PARTNER)
      const place = positionManager.get(getDanceMaster().state.formation, spot)
      return [walkTo(place, { beats: numBeats, veer: Turns.RIGHT, bulge: BULGE })]
    },
    { title: 'Switch With Partner' },
  )

export const fastSwitchWithPartner = (): Promise<void> => switchWithPartner(2)
