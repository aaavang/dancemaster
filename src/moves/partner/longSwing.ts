import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { turnByHand } from './turnByHand'

/** Swing someone in place for 8 bars */
const longSwing = (
  other: typeof Relationships.PARTNER | typeof Relationships.CORNER,
  title: string,
  endFacing: typeof EndFacing.PARTNER | typeof EndFacing.CORNER,
): Promise<void> => turnByHand(other, Turns.RIGHT, { title, halves: 6, beats: 16, endFacing })

/** Finish facing your partner, to swing them next */
export const longSwingCorner = (): Promise<void> =>
  longSwing(Relationships.CORNER, 'Swing Corner', EndFacing.PARTNER)
/** Finish facing your corner */
export const longSwingPartner = (): Promise<void> =>
  longSwing(Relationships.PARTNER, 'Swing Partner', EndFacing.CORNER)

declareTraits([longSwingCorner, longSwingPartner], MoveTraits.SPINS)
