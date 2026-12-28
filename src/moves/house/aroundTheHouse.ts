import { Directions, MoveTraits } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { quarterHouse } from './quarterHouse'
import type { DanceMasterInstance } from '../../types'

export const aroundTheHouse = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Around the House')
  headerManager.freeze()
  for (let i = 0; i < 4; i++) {
    await quarterHouse(danceMaster, Directions.RIGHT)
  }
  headerManager.unfreeze()
}

declareTraits([aroundTheHouse], MoveTraits.SPINS)
