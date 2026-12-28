import { EndFacing, MoveTraits, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'

export const seeSaw = (): Promise<void> =>
  houseAround(Turns.LEFT, { title: 'See Saw', eighths: 8, endFacing: EndFacing.CENTER })

declareTraits([seeSaw], MoveTraits.SPINS)
