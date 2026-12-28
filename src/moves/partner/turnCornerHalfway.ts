import { EndFacing, Relationships, Turns } from '../../enums'
import { turnHalfway } from './turnHalfway'
import type { DanceMasterInstance, EndFacingType, LeftOrRight } from '../../types'

const turnCornerHalfway = (
  danceMaster: DanceMasterInstance,
  hand: LeftOrRight,
  endFacing: EndFacingType,
): Promise<void> =>
  turnHalfway(danceMaster, Relationships.CORNER, hand, { title: `Turn Corner Halfway ${hand}`, endFacing })

export const turnCornerHalfwayByTheRight = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnCornerHalfway(danceMaster, Turns.RIGHT, endFacing)
export const turnCornerHalfwayByTheLeft = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnCornerHalfway(danceMaster, Turns.LEFT, endFacing)
