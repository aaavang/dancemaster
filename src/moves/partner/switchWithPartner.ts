import { Relationships } from '../../enums'
import { walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { relatedSpot } from '../core/spots'
import type { DanceMasterInstance } from '../../types'

export const switchWithPartner = (danceMaster: DanceMasterInstance, numBeats = 4): Promise<void> =>
  perform(
    danceMaster,
    (dancer) => {
      const spot = relatedSpot(danceMaster, dancer, Relationships.PARTNER)
      return [walkTo(positionManager.get(danceMaster.state.formation, spot), { beats: numBeats })]
    },
    { title: 'Switch With Partner' },
  )

export const fastSwitchWithPartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  switchWithPartner(danceMaster, 2)
