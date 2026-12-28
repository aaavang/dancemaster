import { Role, StepDirections, Turns } from '../../enums'
import { together, turn } from '../core/actions'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { DanceMasterInstance, LeftOrRight, RoleName } from '../../types'

const twoThreesWhileTurningAround = (
  danceMaster: DanceMasterInstance,
  side: LeftOrRight,
  whosActive: RoleName,
): Promise<void> =>
  perform(danceMaster, [together(twoThreesSteps(side), [turn(Turns.RIGHT, 180, { beats: 4 })])], {
    title: 'Two Threes, Turning Around',
    whosActive,
    onFinish: (dancer) => {
      dancer.turnedAround = !dancer.turnedAround
    },
  })

export const followsTwoThreesToTheLeftWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, StepDirections.LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeftWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, StepDirections.LEFT, Role.LEAD)
export const followsTwoThreesToTheRightWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, StepDirections.RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRightWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, StepDirections.RIGHT, Role.LEAD)
