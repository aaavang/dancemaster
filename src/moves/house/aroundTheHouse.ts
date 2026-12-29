import { EndFacing, Formations, MoveTraits, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'

export const aroundTheHouse = (): Promise<void> => houseAround(Turns.RIGHT, { title: 'Around the House', eighths: 8 })
export const aroundTheHouseEndFacingCenter = (): Promise<void> =>
  houseAround(Turns.RIGHT, { title: 'Around the House', eighths: 8, endFacing: EndFacing.CENTER })

declareTraits([aroundTheHouse, aroundTheHouseEndFacingCenter], MoveTraits.SPINS)

declareFormation(
  [aroundTheHouse, aroundTheHouseEndFacingCenter],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.SIX_COUPLE_RING,
)
