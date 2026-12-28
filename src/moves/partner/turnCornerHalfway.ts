import { EndFacing, Relationships, Turns } from '../../enums'
import { turnHalfway } from './turnHalfway'
import type { EndFacingType, LeftOrRight } from '../../types'

const turnCornerHalfway = (hand: LeftOrRight, endFacing: EndFacingType): Promise<void> =>
  turnHalfway(Relationships.CORNER, hand, { title: `Turn Corner Halfway ${hand}`, endFacing })

export const turnCornerHalfwayByTheRight = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnCornerHalfway(Turns.RIGHT, endFacing)
export const turnCornerHalfwayByTheLeft = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnCornerHalfway(Turns.LEFT, endFacing)
