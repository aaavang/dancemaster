import { Relationships } from '../../enums'
import { walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'

export const switchWithPartner = (numBeats = 4): Promise<void> =>
  perform(
    (dancer) => {
      const spot = relatedSpot(dancer, Relationships.PARTNER)
      return [walkTo(positionManager.get(getDanceMaster().state.formation, spot), { beats: numBeats })]
    },
    { title: 'Switch With Partner' },
  )

export const fastSwitchWithPartner = (): Promise<void> => switchWithPartner(2)
