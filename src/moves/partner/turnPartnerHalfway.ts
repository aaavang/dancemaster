import { EndFacing, Relationships, Turns } from '../../enums'
import { turnHalfway } from './turnHalfway'
import type { DanceMasterInstance, EndFacingType, LeftOrRight } from '../../types'

export const turnPartnerHalfway = (
  danceMaster: DanceMasterInstance,
  hand: LeftOrRight,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
): Promise<void> =>
  turnHalfway(danceMaster, Relationships.PARTNER, hand, { title: `Turn Partner Halfway ${hand}`, endFacing })

export const turnPartnerHalfwayByTheRight = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnPartnerHalfway(danceMaster, Turns.RIGHT, endFacing)
export const turnPartnerHalfwayByTheRightEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<void> =>
  turnPartnerHalfway(danceMaster, Turns.RIGHT, EndFacing.CENTER)
export const turnPartnerHalfwayByTheLeft = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnPartnerHalfway(danceMaster, Turns.LEFT, endFacing)
export const turnPartnerHalfwayByTheLeftEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<void> =>
  turnPartnerHalfway(danceMaster, Turns.LEFT, EndFacing.CENTER)
