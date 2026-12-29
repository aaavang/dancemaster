import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { turnHalfway } from './turnHalfway'
import type { EndFacingType, LeftOrRight } from '../../types'

// Turning in to your partner and back out again takes longer than staying face to face
export const turnPartnerHalfway = (hand: LeftOrRight, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnHalfway(Relationships.PARTNER, hand, {
    title: `Turn Partner Halfway ${hand}`,
    endFacing,
    beats: endFacing === EndFacing.NO_CHANGE ? 2 : 4,
  })

export const turnPartnerHalfwayByTheRight = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnPartnerHalfway(Turns.RIGHT, endFacing)
export const turnPartnerHalfwayByTheRightEndFacingCenter = (): Promise<void> =>
  turnPartnerHalfway(Turns.RIGHT, EndFacing.CENTER)
export const turnPartnerHalfwayByTheLeft = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnPartnerHalfway(Turns.LEFT, endFacing)
export const turnPartnerHalfwayByTheLeftEndFacingCenter = (): Promise<void> =>
  turnPartnerHalfway(Turns.LEFT, EndFacing.CENTER)

// From facing the center, turning in to your partner, going half way round and turning back out adds up to a full turn
declareTraits(
  [turnPartnerHalfwayByTheRightEndFacingCenter, turnPartnerHalfwayByTheLeftEndFacingCenter],
  MoveTraits.SPINS,
)

declareFormation(
  [
    turnPartnerHalfwayByTheRight,
    turnPartnerHalfwayByTheRightEndFacingCenter,
    turnPartnerHalfwayByTheLeft,
    turnPartnerHalfwayByTheLeftEndFacingCenter,
  ],
  ...ROOM_TO_TURN_PARTNER,
)
