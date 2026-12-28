import { Directions, MoveTraits, Role } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { innerCircle } from './innerCircle'
import type { DanceMasterInstance, RoleName } from '../../types'

/** All the way around, stepping in on the first quarter and back out on the last */
const fastInnerCircleLeft = (danceMaster: DanceMasterInstance, whosActive: RoleName): Promise<void> =>
  innerCircle(
    danceMaster,
    Directions.LEFT,
    whosActive,
    `Fast Inner Circle LEFT - ${whosActive === Role.LEAD ? 'Leads' : 'Follows'}`,
    [
      { quarters: 1, beats: 2, isInner: true, isStraight: true },
      { quarters: 2, beats: 4, isInner: true },
      { quarters: 1, beats: 2, isStraight: true },
    ],
  )

export const followsFastInnerCircleLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  fastInnerCircleLeft(danceMaster, Role.FOLLOW)
export const leadsFastInnerCircleLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  fastInnerCircleLeft(danceMaster, Role.LEAD)

declareTraits([followsFastInnerCircleLeft, leadsFastInnerCircleLeft], MoveTraits.SPINS)
