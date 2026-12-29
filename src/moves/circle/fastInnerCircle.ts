import { Directions, MoveTraits, Role } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { innerCircle } from './innerCircle'
import type { RoleName } from '../../types'

/** All the way around, stepping in on the first quarter and back out on the last */
const fastInnerCircleLeft = (whosActive: RoleName): Promise<void> =>
  innerCircle(
    Directions.LEFT,
    whosActive,
    `Fast Inner Circle LEFT - ${whosActive === Role.LEAD ? 'Leads' : 'Follows'}`,
    [
      { quarters: 1, beats: 2, isInner: true, isStraight: true },
      { quarters: 2, beats: 4, isInner: true },
      { quarters: 1, beats: 2, isStraight: true },
    ],
  )

export const followsFastInnerCircleLeft = (): Promise<void> => fastInnerCircleLeft(Role.FOLLOW)
export const leadsFastInnerCircleLeft = (): Promise<void> => fastInnerCircleLeft(Role.LEAD)

declareTraits([followsFastInnerCircleLeft, leadsFastInnerCircleLeft], MoveTraits.SPINS)

declareFormation([followsFastInnerCircleLeft, leadsFastInnerCircleLeft], ...SQUARE_SETS)
