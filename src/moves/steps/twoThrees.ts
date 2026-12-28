import { Role, StepDirections } from '../../enums'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { DanceMasterInstance, LeftOrRight, RoleName } from '../../types'

export const twoThrees = (
  danceMaster: DanceMasterInstance,
  side: LeftOrRight,
  whosActive: RoleName = Role.ALL,
): Promise<void> => perform(danceMaster, twoThreesSteps(side), { title: 'Two Threes', whosActive })

export const twoThreesToTheRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, StepDirections.RIGHT)
export const twoThreesToTheLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, StepDirections.LEFT)
export const followsTwoThreesToTheRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, StepDirections.RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, StepDirections.RIGHT, Role.LEAD)
export const followsTwoThreesToTheLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, StepDirections.LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, StepDirections.LEFT, Role.LEAD)
