import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER, ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { turnByHand } from './turnByHand'
import type { LeftOrRight } from '../../types'

/** Turn your corner, the dancer next to you who isn't your partner, once around in 8 beats, and finish facing your partner */
const turnCornerOnce = (hand: LeftOrRight): Promise<void> =>
  turnByHand(Relationships.CORNER, hand, {
    title: `Turn Corner by the ${hand}`,
    halves: 2,
    beats: 8,
    endFacing: EndFacing.PARTNER,
  })
export const turnCornerOnceByTheRight = (): Promise<void> => turnCornerOnce(Turns.RIGHT)
export const turnCornerOnceByTheLeft = (): Promise<void> => turnCornerOnce(Turns.LEFT)

/** Turn your partner once around by one hand, and finish in your own places facing the centre */
const turnPartnerOnce = (beats: number, hand: LeftOrRight = Turns.RIGHT): Promise<void> =>
  turnByHand(Relationships.PARTNER, hand, {
    title: `Turn Partner by the ${hand}`,
    halves: 2,
    beats,
    endFacing: EndFacing.CENTER,
  })
export const turnPartnerOnceByTheRight = (): Promise<void> => turnPartnerOnce(8)
export const fastTurnPartnerOnceByTheRight = (): Promise<void> => turnPartnerOnce(4)
export const turnPartnerOnceByTheLeft = (): Promise<void> => turnPartnerOnce(8, Turns.LEFT)

declareTraits(
  [
    turnCornerOnceByTheRight,
    turnCornerOnceByTheLeft,
    turnPartnerOnceByTheRight,
    fastTurnPartnerOnceByTheRight,
    turnPartnerOnceByTheLeft,
  ],
  MoveTraits.SPINS,
)

declareFormation(
  [turnPartnerOnceByTheRight, fastTurnPartnerOnceByTheRight, turnPartnerOnceByTheLeft],
  ...ROOM_TO_TURN_PARTNER,
)
declareFormation([turnCornerOnceByTheRight, turnCornerOnceByTheLeft], ...ROOM_TO_TURN_CORNER)
