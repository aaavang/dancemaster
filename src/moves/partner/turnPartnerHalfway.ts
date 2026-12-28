import { EndFacing, Relationships, Turns } from '../../enums'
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
