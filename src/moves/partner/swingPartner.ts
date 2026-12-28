import { EndFacing, MoveTraits, Pivots, Turns } from '../../enums'
import { orbit } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { spotOf } from '../core/spots'
import type { DanceMasterInstance, EndFacingType } from '../../types'

export const swingPartner = (
  danceMaster: DanceMasterInstance,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
): Promise<void> =>
  perform(
    danceMaster,
    (dancer) => [
      orbit(Pivots.PARTNER, Turns.RIGHT, 720, {
        beats: 8,
        endAt: positionManager.get(danceMaster.state.formation, spotOf(dancer)),
        endFacing: endFacing === EndFacing.NO_CHANGE ? EndFacing.PARTNER : endFacing,
      }),
    ],
    { title: 'Swing Partner' },
  )

export const swingPartnerEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<void> =>
  swingPartner(danceMaster, EndFacing.CENTER)

declareTraits([swingPartner, swingPartnerEndFacingCenter], MoveTraits.SPINS)
