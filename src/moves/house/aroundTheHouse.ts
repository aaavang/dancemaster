import { EndFacing, MoveTraits, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { houseAround } from './houseAround'

export const aroundTheHouse = (): Promise<void> => houseAround(Turns.RIGHT, { title: 'Around the House', eighths: 8 })
export const aroundTheHouseEndFacingCenter = (): Promise<void> =>
  houseAround(Turns.RIGHT, { title: 'Around the House', eighths: 8, endFacing: EndFacing.CENTER })

declareTraits([aroundTheHouse, aroundTheHouseEndFacingCenter], MoveTraits.SPINS)
