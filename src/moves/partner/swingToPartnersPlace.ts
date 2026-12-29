import { EndFacing, MoveTraits, Pivots, Relationships, Turns } from '../../enums'
import { orbit } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'

/** Swing slowly, one and a half times around, to finish in each other's places */
export const swingToPartnersPlace = (): Promise<void> =>
  perform(
    (dancer) => [
      orbit(Pivots.PARTNER, Turns.RIGHT, 540, {
        beats: 8,
        faceToFace: true,
        endAt: positionManager.get(getDanceMaster().state.formation, relatedSpot(dancer, Relationships.PARTNER)),
        endFacing: EndFacing.PARTNER,
      }),
    ],
    { title: "Swing to Partner's Place" },
  )

declareTraits([swingToPartnersPlace], MoveTraits.SPINS)

declareFormation([swingToPartnersPlace], ...ROOM_TO_TURN_PARTNER)
