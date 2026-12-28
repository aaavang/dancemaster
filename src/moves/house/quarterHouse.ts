import { MoveTraits, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'
import type { DanceMasterInstance } from '../../types'

export const quarterHouseRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  houseAround(danceMaster, Turns.RIGHT, { title: 'Quarter House RIGHT', eighths: 2 })
export const quarterHouseLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  houseAround(danceMaster, Turns.LEFT, { title: 'Quarter House LEFT', eighths: 2 })

declareTraits([quarterHouseRight, quarterHouseLeft], MoveTraits.SPINS)
