import { EndFacing, Formations, MoveTraits, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'

export const seeSaw = (): Promise<void> =>
  houseAround(Turns.LEFT, { title: 'See Saw', eighths: 8, endFacing: EndFacing.CENTER })

declareTraits([seeSaw], MoveTraits.SPINS)

declareFormation([seeSaw], Formations.EIGHT_HAND_SQUARE, Formations.TWO_FACING_TWO, Formations.SIX_COUPLE_RING)
