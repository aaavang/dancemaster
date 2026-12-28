import { MoveTraits, Role, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { SIDESTEP_DISTANCE } from './shared'
import type { LeftOrRight, RoleName } from '../../types'

export const sidestepOneWay = (side: LeftOrRight, whosActive: RoleName = Role.ALL): Promise<void> =>
  perform([step(side, SIDESTEP_DISTANCE, { beats: 4 })], { title: `Sidestep ${side}`, whosActive })

export const leadsSidestepOneWayLeft = (): Promise<void> => sidestepOneWay(StepDirections.LEFT, Role.LEAD)
export const leadsSidestepOneWayRight = (): Promise<void> => sidestepOneWay(StepDirections.RIGHT, Role.LEAD)
export const followsSidestepOneWayLeft = (): Promise<void> => sidestepOneWay(StepDirections.LEFT, Role.FOLLOW)
export const followsSidestepOneWayRight = (): Promise<void> => sidestepOneWay(StepDirections.RIGHT, Role.FOLLOW)

declareTraits(
  [
    leadsSidestepOneWayLeft,
    leadsSidestepOneWayRight,
    followsSidestepOneWayLeft,
    followsSidestepOneWayRight,
  ],
  MoveTraits.LEAVES_SPOT,
)
