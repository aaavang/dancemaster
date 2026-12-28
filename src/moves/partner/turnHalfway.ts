import { EndFacing } from '../../enums'
import { turnByHand } from './turnByHand'
import type { EndFacingType, LeftOrRight, Relationship } from '../../types'

/** Take hands with another dancer and swap places. By default you finish facing each other. */
export const turnHalfway = (
  other: Relationship,
  hand: LeftOrRight,
  { title, endFacing, beats = 2 }: { title: string; endFacing: EndFacingType; beats?: number },
): Promise<void> =>
  turnByHand(other, hand, {
    title,
    halves: 1,
    beats,
    endFacing: endFacing === EndFacing.NO_CHANGE ? other : endFacing,
  })
