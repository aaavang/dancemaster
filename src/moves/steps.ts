import { Easings, EndFacing, Role, StepDirections, Turns } from './utils'
import { face, step, together, turn } from './actions'
import { perform } from './perform'
import type { Action } from './actions'
import type { DanceMasterInstance, LeftOrRight, RoleName } from '../types'

const { LEFT, RIGHT } = StepDirections

const SIDESTEP_DISTANCE = 100
const TWO_THREES_DISTANCE = 10

const oppositeSide = (side: LeftOrRight): LeftOrRight => (side === LEFT ? RIGHT : LEFT)

const twoThreesSteps = (side: LeftOrRight): Action[] => {
  const otherSide = oppositeSide(side)
  const timing = { beats: 1, easing: Easings.SNAPPY }
  return [
    step(side, TWO_THREES_DISTANCE, timing),
    step(otherSide, TWO_THREES_DISTANCE, timing),
    step(otherSide, TWO_THREES_DISTANCE, timing),
    step(side, TWO_THREES_DISTANCE, timing),
  ]
}

export const sidestep = (danceMaster: DanceMasterInstance, side: LeftOrRight): Promise<void> =>
  perform(
    danceMaster,
    [step(side, SIDESTEP_DISTANCE, { beats: 4 }), step(oppositeSide(side), SIDESTEP_DISTANCE, { beats: 4 })],
    { title: `Sidestep ${side}` },
  )

export const sidestepOneWay = (
  danceMaster: DanceMasterInstance,
  side: LeftOrRight,
  whosActive: RoleName = Role.ALL,
): Promise<void> =>
  perform(danceMaster, [step(side, SIDESTEP_DISTANCE, { beats: 4 })], { title: `Sidestep ${side}`, whosActive })

export const twoThrees = (
  danceMaster: DanceMasterInstance,
  side: LeftOrRight,
  whosActive: RoleName = Role.ALL,
): Promise<void> => perform(danceMaster, twoThreesSteps(side), { title: 'Two Threes', whosActive })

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

const twoThreesEndFacingPartner = (danceMaster: DanceMasterInstance, side: LeftOrRight): Promise<void> =>
  perform(danceMaster, [together(twoThreesSteps(side), [face(EndFacing.PARTNER, { beats: 2 })])], {
    title: 'Two Threes, End Facing Partner',
  })

export const sidestepRight = (danceMaster: DanceMasterInstance): Promise<void> => sidestep(danceMaster, RIGHT)
export const sidestepLeft = (danceMaster: DanceMasterInstance): Promise<void> => sidestep(danceMaster, LEFT)

export const leadsSidestepOneWayLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, LEFT, Role.LEAD)
export const leadsSidestepOneWayRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, RIGHT, Role.LEAD)
export const followsSidestepOneWayLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, LEFT, Role.FOLLOW)
export const followsSidestepOneWayRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  sidestepOneWay(danceMaster, RIGHT, Role.FOLLOW)

export const twoThreesToTheRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, RIGHT)
export const twoThreesToTheLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, LEFT)
export const followsTwoThreesToTheRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, RIGHT, Role.LEAD)
export const followsTwoThreesToTheLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThrees(danceMaster, LEFT, Role.LEAD)

export const followsTwoThreesToTheLeftWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, LEFT, Role.FOLLOW)
export const leadsTwoThreesToTheLeftWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, LEFT, Role.LEAD)
export const followsTwoThreesToTheRightWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, RIGHT, Role.FOLLOW)
export const leadsTwoThreesToTheRightWhileTurningAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesWhileTurningAround(danceMaster, RIGHT, Role.LEAD)

export const twoThreesToTheRightEndFacingPartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesEndFacingPartner(danceMaster, RIGHT)
export const twoThreesToTheLeftEndFacingPartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesEndFacingPartner(danceMaster, LEFT)
