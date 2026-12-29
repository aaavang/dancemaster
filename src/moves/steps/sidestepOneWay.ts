import { Formations, MoveTraits, Role, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { WITH_COUPLES } from '../core/formationSets'
import { perform } from '../core/perform'
import { SIDESTEP_DISTANCE } from './shared'
import type { LeftOrRight, RoleName } from '../../types'

export const sidestepOneWay = (side: LeftOrRight, whosActive: RoleName = Role.ALL): Promise<void> =>
  perform([step(side, SIDESTEP_DISTANCE, { beats: 4 })], { title: `Sidestep ${side}`, whosActive })

export const sidestepOneWayLeft = (): Promise<void> => sidestepOneWay(StepDirections.LEFT)
export const sidestepOneWayRight = (): Promise<void> => sidestepOneWay(StepDirections.RIGHT)
export const leadsSidestepOneWayLeft = (): Promise<void> => sidestepOneWay(StepDirections.LEFT, Role.LEAD)
export const leadsSidestepOneWayRight = (): Promise<void> => sidestepOneWay(StepDirections.RIGHT, Role.LEAD)
export const followsSidestepOneWayLeft = (): Promise<void> => sidestepOneWay(StepDirections.LEFT, Role.FOLLOW)
export const followsSidestepOneWayRight = (): Promise<void> => sidestepOneWay(StepDirections.RIGHT, Role.FOLLOW)

declareTraits(
  [
    sidestepOneWayLeft,
    sidestepOneWayRight,
    leadsSidestepOneWayLeft,
    leadsSidestepOneWayRight,
    followsSidestepOneWayLeft,
    followsSidestepOneWayRight,
  ],
  MoveTraits.LEAVES_SPOT,
)

declareFormation([leadsSidestepOneWayRight, followsSidestepOneWayLeft], ...WITH_COUPLES)
declareFormation(
  [leadsSidestepOneWayLeft, followsSidestepOneWayRight],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.TWO_COUPLE_LINES,
  Formations.THREE_COUPLE_LINES,
  Formations.FIVE_COUPLE_LINES,
  Formations.SIX_COUPLE_LINES,
  Formations.THREE_COUPLE_RING,
)
