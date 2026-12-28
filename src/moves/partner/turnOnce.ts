import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { orbit } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import type { EndFacingType, LeftOrRight, Relationship } from '../../types'

/** Take someone by the hand and go once around each other, back to your own place */
export const turnOnce = (
  other: Relationship,
  hand: LeftOrRight,
  { title, endFacing, beats }: { title: string; endFacing: Exclude<EndFacingType, 'NO_CHANGE'>; beats: number },
): Promise<void> =>
  perform(
    (dancer) => [
      orbit(other, hand, 360, {
        beats,
        faceToFace: true,
        endAt: positionManager.get(getDanceMaster().state.formation, spotOf(dancer)),
        endFacing,
      }),
    ],
    { title },
  )

export const turnCornerOnceByTheRight = (): Promise<void> =>
  turnOnce(Relationships.CORNER, Turns.RIGHT, {
    title: 'Turn Corner by the RIGHT',
    endFacing: EndFacing.PARTNER,
    beats: 8,
  })
export const turnPartnerOnceByTheRight = (): Promise<void> =>
  turnOnce(Relationships.PARTNER, Turns.RIGHT, {
    title: 'Turn Partner by the RIGHT',
    endFacing: EndFacing.CENTER,
    beats: 8,
  })

declareTraits([turnCornerOnceByTheRight, turnPartnerOnceByTheRight], MoveTraits.SPINS)
