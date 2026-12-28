import { Directions, MoveTraits, Role } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { innerCircle } from './innerCircle'
import type { DanceMasterInstance, Direction, RoleName } from '../../types'

const innerQuarterCircle = (
  danceMaster: DanceMasterInstance,
  direction: Direction,
  whosActive: RoleName,
  endInRegularPosition: boolean,
): Promise<void> =>
  innerCircle(
    danceMaster,
    direction,
    whosActive,
    `Inner Quarter Circle ${direction} - ${whosActive === Role.LEAD ? 'Leads' : 'Follows'}`,
    [{ quarters: 1, beats: 4, isInner: !endInRegularPosition, isStraight: true }],
  )

export const leadsInnerQuarterCircleRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.LEAD, false)
export const leadsInnerQuarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.LEAD, false)
export const followsInnerQuarterCircleRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.FOLLOW, false)
export const followsInnerQuarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.FOLLOW, false)
export const leadsInnerQuarterCircleRightEndHome = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.LEAD, true)
export const leadsInnerQuarterCircleLeftEndHome = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.LEAD, true)
export const followsInnerQuarterCircleRightEndHome = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.FOLLOW, true)
export const followsInnerQuarterCircleLeftEndHome = (danceMaster: DanceMasterInstance): Promise<void> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.FOLLOW, true)

declareTraits(
  [
    leadsInnerQuarterCircleRight,
    leadsInnerQuarterCircleLeft,
    followsInnerQuarterCircleRight,
    followsInnerQuarterCircleLeft,
  ],
  MoveTraits.LEAVES_SPOT,
)
