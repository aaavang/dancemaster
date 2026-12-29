import { Role, StepDirections, Turns } from '../../enums'
import { together, turn } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { WITH_COUPLES } from '../core/formationSets'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { LeftOrRight, RoleName } from '../../types'

/** The leads or the follows dance two threes, turning half way around to the right as they go, to look out from the set or back in again */
const twoThreesWhileTurningAround = (side: LeftOrRight, whosActive: RoleName): Promise<void> =>
  perform([together(twoThreesSteps(side), [turn(Turns.RIGHT, 180, { beats: 4 })])], {
    title: 'Two Threes, Turning Around',
    whosActive,
    onFinish: (dancer) => {
      dancer.turnedAround = !dancer.turnedAround
    },
  })

export const followsTwoThreesToTheLeftWhileTurningAround = (): Promise<void> =>
  twoThreesWhileTurningAround(StepDirections.LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeftWhileTurningAround = (): Promise<void> =>
  twoThreesWhileTurningAround(StepDirections.LEFT, Role.LEAD)
export const followsTwoThreesToTheRightWhileTurningAround = (): Promise<void> =>
  twoThreesWhileTurningAround(StepDirections.RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRightWhileTurningAround = (): Promise<void> =>
  twoThreesWhileTurningAround(StepDirections.RIGHT, Role.LEAD)

declareFormation(
  [
    followsTwoThreesToTheLeftWhileTurningAround,
    leadsTwoThreesToTheLeftWhileTurningAround,
    followsTwoThreesToTheRightWhileTurningAround,
    leadsTwoThreesToTheRightWhileTurningAround,
  ],
  ...WITH_COUPLES,
)
