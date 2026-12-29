import { EndFacing, Relationships, Turns } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { turnHalfway } from './turnHalfway'
import type { LeftOrRight } from '../../types'

const linkArmsHalfway = (arm: LeftOrRight): Promise<void> =>
  turnHalfway(Relationships.PARTNER, arm, { title: `Link ${arm} Arms`, endFacing: EndFacing.NO_CHANGE, beats: 4 })

/** Link arms with your partner and dance two threes around to their place */
export const linkRightArmsHalfway = (): Promise<void> => linkArmsHalfway(Turns.RIGHT)
export const linkLeftArmsHalfway = (): Promise<void> => linkArmsHalfway(Turns.LEFT)

declareFormation([linkRightArmsHalfway, linkLeftArmsHalfway], ...ROOM_TO_TURN_PARTNER)
