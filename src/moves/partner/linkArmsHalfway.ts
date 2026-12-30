import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_PARTNER } from '../core/formationSets'
import { turnHalfway } from './turnHalfway'
import type { EndFacingType, LeftOrRight } from '../../types'

const linkArmsHalfway = (arm: LeftOrRight, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<void> =>
  turnHalfway(Relationships.PARTNER, arm, { title: `Link ${arm} Arms`, endFacing, beats: 4 })

/** Link arms with your partner and dance two threes around to their place */
export const linkRightArmsHalfway = (): Promise<void> => linkArmsHalfway(Turns.RIGHT)
export const linkLeftArmsHalfway = (): Promise<void> => linkArmsHalfway(Turns.LEFT)
export const linkRightArmsHalfwayEndFacingCenter = (): Promise<void> => linkArmsHalfway(Turns.RIGHT, EndFacing.CENTER)
export const linkLeftArmsHalfwayEndFacingCenter = (): Promise<void> => linkArmsHalfway(Turns.LEFT, EndFacing.CENTER)

// From facing the center, some go all the way around
declareTraits([linkRightArmsHalfwayEndFacingCenter, linkLeftArmsHalfwayEndFacingCenter], MoveTraits.SPINS)

declareFormation(
  [
    linkRightArmsHalfway, linkLeftArmsHalfway,
    linkRightArmsHalfwayEndFacingCenter, linkLeftArmsHalfwayEndFacingCenter,
  ],
  ...ROOM_TO_TURN_PARTNER,
)
