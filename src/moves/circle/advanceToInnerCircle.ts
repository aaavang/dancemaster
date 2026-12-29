import { Directions, MoveTraits, Role } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { innerCircle } from './innerCircle'
import type { RoleName } from '../../types'

/** Walk slowly in from the regular spot to the inner circle */
const advanceToInnerCircle = (whosActive: RoleName): Promise<void> =>
  innerCircle(
    Directions.LEFT,
    whosActive,
    `${whosActive === Role.LEAD ? 'Leads' : 'Follows'} Advance to the Center`,
    [{ quarters: 0, beats: 8, isInner: true, isStraight: true }],
  )

export const leadsAdvanceToInnerCircle = (): Promise<void> => advanceToInnerCircle(Role.LEAD)
export const followsAdvanceToInnerCircle = (): Promise<void> => advanceToInnerCircle(Role.FOLLOW)

declareTraits([leadsAdvanceToInnerCircle, followsAdvanceToInnerCircle], MoveTraits.LEAVES_SPOT)

declareFormation([followsAdvanceToInnerCircle, leadsAdvanceToInnerCircle], ...SQUARE_SETS)
