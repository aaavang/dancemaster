import { Role, StepDirections } from '../../enums'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { LeftOrRight, RoleName } from '../../types'

export const twoThrees = (
  side: LeftOrRight,
  whosActive: RoleName = Role.ALL,
): Promise<void> => perform(twoThreesSteps(side), { title: 'Two Threes', whosActive })

export const twoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT)
export const twoThreesToTheLeft = (): Promise<void> => twoThrees(StepDirections.LEFT)
export const followsTwoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRight = (): Promise<void> => twoThrees(StepDirections.RIGHT, Role.LEAD)
export const followsTwoThreesToTheLeft = (): Promise<void> => twoThrees(StepDirections.LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeft = (): Promise<void> => twoThrees(StepDirections.LEFT, Role.LEAD)
