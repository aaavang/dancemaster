import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER, ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { turnByHand } from './turnByHand'
import type { EndFacingType, LeftOrRight, Relationship } from '../../types'

const linkArmsOnce = (
  other: Relationship,
  arm: LeftOrRight,
  { beats, endFacing }: { beats: number; endFacing: Exclude<EndFacingType, 'NO_CHANGE'> },
): Promise<void> => turnByHand(other, arm, { title: `Link ${arm} Arms`, halves: 2, beats, endFacing })

/** In 6 beats, after clapping twice */
export const linkRightArmsOnce = (): Promise<void> =>
  linkArmsOnce(Relationships.PARTNER, Turns.RIGHT, { beats: 6, endFacing: EndFacing.CENTER })
export const linkRightArmsWithCornerOnce = (): Promise<void> =>
  linkArmsOnce(Relationships.CORNER, Turns.RIGHT, { beats: 4, endFacing: EndFacing.PARTNER })
export const linkLeftArmsWithPartnerOnce = (): Promise<void> =>
  linkArmsOnce(Relationships.PARTNER, Turns.LEFT, { beats: 4, endFacing: EndFacing.CORNER })

export const linkRightArmsWithPartnerOnce = (): Promise<void> =>
  linkArmsOnce(Relationships.PARTNER, Turns.RIGHT, { beats: 4, endFacing: EndFacing.CORNER })
export const linkLeftArmsWithCornerOnce = (): Promise<void> =>
  linkArmsOnce(Relationships.CORNER, Turns.LEFT, { beats: 4, endFacing: EndFacing.PARTNER })

declareTraits(
  [
    linkRightArmsOnce,
    linkRightArmsWithCornerOnce,
    linkLeftArmsWithPartnerOnce,
    linkRightArmsWithPartnerOnce,
    linkLeftArmsWithCornerOnce,
  ],
  MoveTraits.SPINS,
)

declareFormation(
  [linkRightArmsOnce, linkLeftArmsWithPartnerOnce, linkRightArmsWithPartnerOnce],
  ...ROOM_TO_TURN_PARTNER,
)
declareFormation([linkRightArmsWithCornerOnce, linkLeftArmsWithCornerOnce], ...ROOM_TO_TURN_CORNER)
