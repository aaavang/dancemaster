import { EndFacing, MoveTraits, Pivots, Turns } from '../../enums'
import { orbit } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import type { EndFacingType } from '../../types'

/** Swing your partner twice around in 8 beats, and finish in your own places facing each other */
export const swingPartner = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  perform(
    (dancer) => [
      orbit(Pivots.PARTNER, Turns.RIGHT, 720, {
        beats: 8,
        faceToFace: true,
        endAt: positionManager.get(getDanceMaster().state.formation, spotOf(dancer)),
        endFacing: endFacing === EndFacing.NO_CHANGE ? EndFacing.PARTNER : endFacing,
      }),
    ],
    { title: 'Swing Partner' },
  )

/** The same, but finish facing the centre of the set */
export const swingPartnerEndFacingCenter = (): Promise<void> => swingPartner(EndFacing.CENTER)

declareTraits([swingPartner, swingPartnerEndFacingCenter], MoveTraits.SPINS)

declareFormation([swingPartner, swingPartnerEndFacingCenter], ...ROOM_TO_TURN_PARTNER)
