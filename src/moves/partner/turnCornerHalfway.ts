import { EndFacing, Relationships, Turns } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER } from '../core/formationSets'
import { turnHalfway } from './turnHalfway'
import type { EndFacingType, LeftOrRight } from '../../types'

/** Take hands with your corner, the dancer next to you who isn't your partner, and swap places in 2 beats. You finish facing each other. */
const turnCornerHalfway = (hand: LeftOrRight, endFacing: EndFacingType): Promise<void> =>
  turnHalfway(Relationships.CORNER, hand, { title: `Turn Corner Halfway ${hand}`, endFacing })

export const turnCornerHalfwayByTheRight = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnCornerHalfway(Turns.RIGHT, endFacing)
export const turnCornerHalfwayByTheLeft = (endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnCornerHalfway(Turns.LEFT, endFacing)

declareFormation([turnCornerHalfwayByTheRight, turnCornerHalfwayByTheLeft], ...ROOM_TO_TURN_CORNER)
