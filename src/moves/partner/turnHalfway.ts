import { EndFacing } from '../../enums'
import { orbit } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'
import type { Relationships } from '../../enums'
import type { EndFacingType, LeftOrRight } from '../../types'

/** Take hands with your partner or corner and swap places. By default you finish facing each other. */
export const turnHalfway = (
  other: typeof Relationships.PARTNER | typeof Relationships.CORNER,
  hand: LeftOrRight,
  { title, endFacing }: { title: string; endFacing: EndFacingType },
): Promise<void> =>
  perform(
    (dancer) => [
      orbit(other, hand, 180, {
        beats: 2,
        endAt: positionManager.get(getDanceMaster().state.formation, relatedSpot(dancer, other)),
        endFacing: endFacing === EndFacing.NO_CHANGE ? other : endFacing,
      }),
    ],
    { title },
  )
