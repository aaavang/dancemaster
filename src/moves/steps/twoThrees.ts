import { Couples, Role, StepDirections } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { WITH_COUPLES, WITH_SIDES, WITH_TOPS } from '../core/formationSets'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { LeftOrRight, WhosActive } from '../../types'

/** Dance two threes in place, in 4 beats, while anyone else stands still */
export const twoThrees = (
  side: LeftOrRight,
  whosActive: WhosActive = Role.ALL,
): Promise<void> => perform(twoThreesSteps(side), { title: 'Two Threes', whosActive })

export const twoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT)
export const topsTwoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT, Couples.TOPS)
export const sidesTwoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT, Couples.SIDES)
export const twoThreesToTheLeft = (): Promise<void> => twoThrees(StepDirections.LEFT)
export const followsTwoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT, Role.LEAD)
export const followsTwoThreesToTheLeft = (): Promise<void> => twoThrees(StepDirections.LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeft = (): Promise<void> => twoThrees(StepDirections.LEFT, Role.LEAD)

declareFormation(
  [followsTwoThreesToTheRight, leadsTwoThreesToTheRight, followsTwoThreesToTheLeft, leadsTwoThreesToTheLeft],
  ...WITH_COUPLES,
)
declareFormation([topsTwoThreesToTheRight], ...WITH_TOPS)
declareFormation([sidesTwoThreesToTheRight], ...WITH_SIDES)
