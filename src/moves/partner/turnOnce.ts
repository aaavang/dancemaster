import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER, ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { turnByHand } from './turnByHand'

/** Turn your corner, the dancer next to you who isn't your partner, once around by the right in 8 beats, and finish facing your partner */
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

declareFormation([turnPartnerOnceByTheRight, fastTurnPartnerOnceByTheRight], ...ROOM_TO_TURN_PARTNER)
declareFormation([turnCornerOnceByTheRight], ...ROOM_TO_TURN_CORNER)
