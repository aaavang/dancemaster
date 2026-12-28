import { Directions, EndFacing, MoveTraits } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { quarterHouse } from './quarterHouse'
import type { DanceMasterInstance } from '../../types'

export const seeSaw = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('See Saw')
  headerManager.freeze()
  for (let i = 0; i < 4; i++) {
    const isLast = i === 3
    await quarterHouse(danceMaster, Directions.LEFT, isLast ? EndFacing.CENTER : EndFacing.NO_CHANGE)
  }
  headerManager.unfreeze()
}

declareTraits([seeSaw], MoveTraits.SPINS)
