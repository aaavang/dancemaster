import { MoveTraits, Role, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { SIDESTEP_DISTANCE } from './shared'
import type { DanceMasterInstance, LeftOrRight, RoleName } from '../../types'

export const sidestepOneWay = (
  danceMaster: DanceMasterInstance,
  side: LeftOrRight,
  whosActive: RoleName = Role.ALL,
): Promise<void> =>
  perform(danceMaster, [step(side, SIDESTEP_DISTANCE, { beats: 4 })], { title: `Sidestep ${side}`, whosActive })

export const leadsSidestepOneWayLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, StepDirections.LEFT, Role.LEAD)
export const leadsSidestepOneWayRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, StepDirections.RIGHT, Role.LEAD)
export const followsSidestepOneWayLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, StepDirections.LEFT, Role.FOLLOW)
export const followsSidestepOneWayRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, StepDirections.RIGHT, Role.FOLLOW)

declareTraits(
  [
    leadsSidestepOneWayLeft,
    leadsSidestepOneWayRight,
    followsSidestepOneWayLeft,
    followsSidestepOneWayRight,
  ],
  MoveTraits.LEAVES_SPOT,
)
