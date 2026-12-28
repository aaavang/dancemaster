import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { turnHalfway } from './turnHalfway'
import type { EndFacingType, LeftOrRight } from '../../types'

export const turnPartnerHalfway = (hand: LeftOrRight, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnHalfway(Relationships.PARTNER, hand, { title: `Turn Partner Halfway ${hand}`, endFacing })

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
