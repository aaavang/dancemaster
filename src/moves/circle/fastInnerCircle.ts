import { Directions, MoveTraits, Role } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { innerQuarterCircle } from './innerQuarterCircle'
import type { DanceMasterInstance } from '../../types'

export const followsFastInnerCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  [1, 2, 3, 4].reduce<Promise<unknown[]>>(
    (promise, val) =>
      promise.then(() => innerQuarterCircle(danceMaster, Directions.LEFT, Role.FOLLOW, val === 4, 2)),
    Promise.resolve([]),
  )
export const leadsFastInnerCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  [1, 2, 3, 4].reduce<Promise<unknown[]>>(
    (promise, val) =>
      promise.then(() => innerQuarterCircle(danceMaster, Directions.LEFT, Role.LEAD, val === 4, 2)),
    Promise.resolve([]),
  )

declareTraits([followsFastInnerCircleLeft, leadsFastInnerCircleLeft], MoveTraits.SPINS)
