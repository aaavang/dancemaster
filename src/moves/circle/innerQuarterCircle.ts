import { Directions, Formations, MoveTraits, Role } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { innerCircle } from './innerCircle'
import type { Direction, RoleName } from '../../types'

/** The leads or the follows sidestep a quarter of the way around a small ring in the middle, while the others stand still */
const innerQuarterCircle = (direction: Direction, whosActive: RoleName, endInRegularPosition: boolean): Promise<void> =>
  innerCircle(
    direction,
    whosActive,
    `Inner Quarter Circle ${direction} - ${whosActive === Role.LEAD ? 'Leads' : 'Follows'}`,
    [{ quarters: 1, beats: 4, isInner: !endInRegularPosition, isStraight: true }],
  )

export const leadsInnerQuarterCircleRight = (): Promise<void> => innerQuarterCircle(Directions.RIGHT, Role.LEAD, false)
export const leadsInnerQuarterCircleLeft = (): Promise<void> => innerQuarterCircle(Directions.LEFT, Role.LEAD, false)
export const followsInnerQuarterCircleRight = (): Promise<void> =>
  innerQuarterCircle(Directions.RIGHT, Role.FOLLOW, false)
export const followsInnerQuarterCircleLeft = (): Promise<void> =>
  innerQuarterCircle(Directions.LEFT, Role.FOLLOW, false)
/** Finish back out in a place in the set, instead of in the small ring */
export const leadsInnerQuarterCircleRightEndHome = (): Promise<void> =>
  innerQuarterCircle(Directions.RIGHT, Role.LEAD, true)
/** Finish back out in a place in the set, instead of in the small ring */
export const leadsInnerQuarterCircleLeftEndHome = (): Promise<void> =>
  innerQuarterCircle(Directions.LEFT, Role.LEAD, true)
/** Finish back out in a place in the set, instead of in the small ring */
export const followsInnerQuarterCircleRightEndHome = (): Promise<void> =>
  innerQuarterCircle(Directions.RIGHT, Role.FOLLOW, true)
/** Finish back out in a place in the set, instead of in the small ring */
export const followsInnerQuarterCircleLeftEndHome = (): Promise<void> =>
  innerQuarterCircle(Directions.LEFT, Role.FOLLOW, true)

declareTraits(
  [
    leadsInnerQuarterCircleRight,
    leadsInnerQuarterCircleLeft,
    followsInnerQuarterCircleRight,
    followsInnerQuarterCircleLeft,
  ],
  MoveTraits.LEAVES_SPOT,
)

declareFormation(
  [
    leadsInnerQuarterCircleRight,
    leadsInnerQuarterCircleLeft,
    followsInnerQuarterCircleRight,
    followsInnerQuarterCircleLeft,
  ],
  ...SQUARE_SETS,
)
declareFormation(
  [
    leadsInnerQuarterCircleRightEndHome,
    leadsInnerQuarterCircleLeftEndHome,
    followsInnerQuarterCircleRightEndHome,
    followsInnerQuarterCircleLeftEndHome,
  ],
  Formations.EIGHT_HAND_SQUARE,
  Formations.THREE_COUPLE_RING,
)
