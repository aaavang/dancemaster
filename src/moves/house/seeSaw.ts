import { EndFacing, MoveTraits, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'
import type { DanceMasterInstance } from '../../types'

export const seeSaw = (danceMaster: DanceMasterInstance): Promise<void> =>
  houseAround(danceMaster, Turns.LEFT, { title: 'See Saw', eighths: 8, endFacing: EndFacing.CENTER })

declareTraits([seeSaw], MoveTraits.SPINS)
