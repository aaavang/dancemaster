import { MoveTraits, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'
import type { DanceMasterInstance } from '../../types'

export const aroundTheHouse = (danceMaster: DanceMasterInstance): Promise<void> =>
  houseAround(danceMaster, Turns.RIGHT, { title: 'Around the House', eighths: 8 })

declareTraits([aroundTheHouse], MoveTraits.SPINS)
