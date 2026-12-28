import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { turnByHand } from './turnByHand'

export const turnCornerOnceByTheRight = (): Promise<void> =>
  turnByHand(Relationships.CORNER, Turns.RIGHT, {
    title: 'Turn Corner by the RIGHT',
    halves: 2,
    beats: 8,
    endFacing: EndFacing.PARTNER,
  })

const turnPartnerOnce = (beats: number): Promise<void> =>
  turnByHand(Relationships.PARTNER, Turns.RIGHT, {
    title: 'Turn Partner by the RIGHT',
    halves: 2,
    beats,
    endFacing: EndFacing.CENTER,
  })
export const turnPartnerOnceByTheRight = (): Promise<void> => turnPartnerOnce(8)
export const fastTurnPartnerOnceByTheRight = (): Promise<void> => turnPartnerOnce(4)

declareTraits(
  [turnCornerOnceByTheRight, turnPartnerOnceByTheRight, fastTurnPartnerOnceByTheRight],
  MoveTraits.SPINS,
)
