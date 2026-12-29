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
export { morrisReel } from './morrisReel'
export { crossReel } from './crossReel'
export { highCauledCap } from './highCauledCap'
export { eightHandJig } from './eightHandJig'
export { fourHandReel } from './fourHandReel'
export { humoursOfBandon } from './humoursOfBandon'
export { tripToTheCottage } from './tripToTheCottage'
export { siegeOfCarrick } from './siegeOfCarrick'
export { antrimReel } from './antrimReel'
export { anRinceMor } from './anRinceMor'
export { rinceFada } from './rinceFada'
export { hasteToTheWedding } from './hasteToTheWedding'
export { glencarReel } from './glencarReel'
export { haymakersJig } from './haymakersJig'
export { bridgeOfAthlone } from './bridgeOfAthlone'
export { wavesOfTory } from './wavesOfTory'
export { gatesOfDerry } from './gatesOfDerry'
export { harvestTimeJig } from './harvestTimeJig'
export { fairyReel } from './fairyReel'
export { rakesOfMallow } from './rakesOfMallow'
export { siegeOfEnnis } from './siegeOfEnnis'
export { dukeReel } from './dukeReel'
export { lannigansBall } from './lannigansBall'
export { sixteenHandReel } from './sixteenHandReel'

import { threeTunes } from './threeTunes'
import { bonfireDance } from './bonfireDance'
import { wallsOfLimerick } from './wallsOfLimerick'
import { sweetsOfMay } from './sweetsOfMay'
import { stPatricksDay } from './stPatricksDay'
import { eightHandReel } from './eightHandReel'
import { morrisReel } from './morrisReel'
import { crossReel } from './crossReel'
import { highCauledCap } from './highCauledCap'
import { eightHandJig } from './eightHandJig'
import { fourHandReel } from './fourHandReel'
import { humoursOfBandon } from './humoursOfBandon'
import { tripToTheCottage } from './tripToTheCottage'
import { siegeOfCarrick } from './siegeOfCarrick'
import { antrimReel } from './antrimReel'
import { anRinceMor } from './anRinceMor'
import { rinceFada } from './rinceFada'
import { hasteToTheWedding } from './hasteToTheWedding'
import { glencarReel } from './glencarReel'
import { haymakersJig } from './haymakersJig'
import { bridgeOfAthlone } from './bridgeOfAthlone'
import { wavesOfTory } from './wavesOfTory'
import { gatesOfDerry } from './gatesOfDerry'
import { harvestTimeJig } from './harvestTimeJig'
import { fairyReel } from './fairyReel'
import { rakesOfMallow } from './rakesOfMallow'
import { siegeOfEnnis } from './siegeOfEnnis'
import { dukeReel } from './dukeReel'
import { lannigansBall } from './lannigansBall'
import { sixteenHandReel } from './sixteenHandReel'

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
  'Morris Reel': {
    name: 'Morris Reel',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: morrisReel,
  },
  'The Cross Reel': {
    name: 'The Cross Reel',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: crossReel,
  },
  'High-Cauled Cap': {
    name: 'High-Cauled Cap',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: highCauledCap,
  },
  'Eight-Hand Jig': {
    name: 'Eight-Hand Jig',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: eightHandJig,
  },
  'Four-Hand Reel': {
    name: 'Four-Hand Reel',
    formation: Formations.TWO_FACING_TWO,
    executor: fourHandReel,
  },
  'Humours of Bandon': {
    name: 'Humours of Bandon',
    formation: Formations.TWO_FACING_TWO,
    executor: humoursOfBandon,
  },
  'Trip to the Cottage': {
    name: 'Trip to the Cottage',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: tripToTheCottage,
  },
  'Siege of Carrick': {
    name: 'Siege of Carrick',
    formation: Formations.TWO_FACING_TWO,
    executor: siegeOfCarrick,
  },
  'Antrim Reel': {
    name: 'Antrim Reel',
    formation: Formations.TWO_FACING_TWO,
    executor: antrimReel,
  },
  'An Rince Mór': {
    name: 'An Rince Mór',
    formation: Formations.EIGHT_HAND_SQUARE,
    executor: anRinceMor,
  },
  'Rince Fada': {
    name: 'Rince Fada',
    formation: Formations.TWO_COUPLE_LINES,
    executor: rinceFada,
  },
  'Haste to the Wedding': {
    name: 'Haste to the Wedding',
    formation: Formations.TWO_COUPLE_LINES,
    executor: hasteToTheWedding,
  },
  'Glencar Reel': {
    name: 'Glencar Reel',
    formation: Formations.THREE_COUPLE_LINES,
    executor: glencarReel,
  },
  "Haymakers' Jig": {
    name: "Haymakers' Jig",
    formation: Formations.FIVE_COUPLE_LINES,
    executor: haymakersJig,
  },
  'Bridge of Athlone': {
    name: 'Bridge of Athlone',
    formation: Formations.FIVE_COUPLE_LINES,
    executor: bridgeOfAthlone,
  },
  'Waves of Tory': {
    name: 'Waves of Tory',
    formation: Formations.SIX_COUPLE_LINES,
    executor: wavesOfTory,
  },
  'Gates of Derry': {
    name: 'Gates of Derry',
    formation: Formations.ALTERNATING_LINES,
    executor: gatesOfDerry,
  },
  'Harvest-Time Jig': {
    name: 'Harvest-Time Jig',
    formation: Formations.THREE_FACING_THREE,
    executor: harvestTimeJig,
  },
  'Fairy Reel': {
    name: 'Fairy Reel',
    formation: Formations.THREE_FACING_THREE,
    executor: fairyReel,
  },
  'Rakes of Mallow': {
    name: 'Rakes of Mallow',
    formation: Formations.THREE_FACING_THREE,
    executor: rakesOfMallow,
  },
  'Siege of Ennis': {
    name: 'Siege of Ennis',
    formation: Formations.FOUR_FACING_FOUR,
    executor: siegeOfEnnis,
  },
  'Duke Reel': {
    name: 'Duke Reel',
    formation: Formations.THREE_COUPLE_RING,
    executor: dukeReel,
  },
  "Lannigan's Ball": {
    name: "Lannigan's Ball",
    formation: Formations.SIX_COUPLE_RING,
    executor: lannigansBall,
  },
  'Sixteen-Hand Reel': {
    name: 'Sixteen-Hand Reel',
    formation: Formations.EIGHT_COUPLE_RING,
    executor: sixteenHandReel,
  },
}
