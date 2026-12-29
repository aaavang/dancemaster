import { Formations } from '../enums'
import type { Formation } from '../types'
export { Dance, CeiliDance, FigureDance } from './dance'
import type { CeiliDance, FigureDance } from './dance'

export { threeTunes } from './threeTunes'
export { bonfireDance } from './bonfireDance'
export { wallsOfLimerick } from './wallsOfLimerick'
export { sweetsOfMay } from './sweetsOfMay'
export { stPatricksDay } from './stPatricksDay'
export { eightHandReel } from './eightHandReel'

import { threeTunes } from './threeTunes'
import { bonfireDance } from './bonfireDance'
import { wallsOfLimerick } from './wallsOfLimerick'
import { sweetsOfMay } from './sweetsOfMay'
import { stPatricksDay } from './stPatricksDay'
import { eightHandReel } from './eightHandReel'

export const dances: Record<string, { name: string; formation: Formation; executor: FigureDance | CeiliDance }> = {
  'The Three Tunes': {
    name: 'The Three Tunes',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: threeTunes,
  },
  'Bonfire Dance': {
    name: 'Bonfire Dance',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: bonfireDance,
  },
  'Walls of Limerick': {
    name: 'Walls of Limerick',
    formation: Formations.TWO_FACING_TWO,
    executor: wallsOfLimerick,
  },
  'The Sweets of May': {
    name: 'The Sweets of May',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: sweetsOfMay,
  },
  "St. Patrick's Day": {
    name: "St. Patrick's Day",
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: stPatricksDay,
  },
  'Eight-Hand Reel': {
    name: 'Eight-Hand Reel',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: eightHandReel,
  },
}
