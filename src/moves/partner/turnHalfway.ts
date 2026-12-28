import { EndFacing } from '../../enums'
import { orbit } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'
import type { EndFacingType, LeftOrRight, Relationship } from '../../types'

/** Take hands with another dancer and swap places. By default you finish facing each other. */
export const turnHalfway = (
  other: Relationship,
  hand: LeftOrRight,
  { title, endFacing, beats = 2 }: { title: string; endFacing: EndFacingType; beats?: number },
): Promise<void> =>
  perform(
    (dancer) => [
      orbit(other, hand, 180, {
        beats,
        faceToFace: true,
        endAt: positionManager.get(getDanceMaster().state.formation, relatedSpot(dancer, other)),
        endFacing: endFacing === EndFacing.NO_CHANGE ? other : endFacing,
      }),
    ],
    { title },
  )
