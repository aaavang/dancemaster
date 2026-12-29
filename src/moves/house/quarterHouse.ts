import { Formations, MoveTraits, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'

/** Couples swing a quarter of the way around the set to the right, into the next couple's places */
export const quarterHouseRight = (): Promise<void> =>
  houseAround(Turns.RIGHT, { title: 'Quarter House RIGHT', eighths: 2 })
/** Couples swing a quarter of the way around the set to the left, into the next couple's places */
export const quarterHouseLeft = (): Promise<void> =>
  houseAround(Turns.LEFT, { title: 'Quarter House LEFT', eighths: 2 })

declareTraits([quarterHouseRight, quarterHouseLeft], MoveTraits.SPINS)

declareFormation(
  [quarterHouseRight, quarterHouseLeft],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.SIX_COUPLE_RING,
)
