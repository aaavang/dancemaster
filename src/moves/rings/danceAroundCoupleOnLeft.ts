import { Formations, MoveTraits, StepDirections } from '../../enums'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { pairsOfCouples } from './couplesInRing'
import { twoCouplesSwingAround } from './twoCouplesSwingAround'

// In full-size pixels, to leave room for the others and stay on the floor
const OPTIONS = { passingDistance: 88, inwards: 55 }

/** Every top and side couple swings once around the couple on their left, who do the same */
export const danceAroundCoupleOnLeft = (): Promise<void> =>
  performParts(
    pairsOfCouples(StepDirections.LEFT).flatMap(([a, b]) => twoCouplesSwingAround(a, b, OPTIONS)),
    { title: 'Dance Around the Couple on the Left' },
  )

declareTraits([danceAroundCoupleOnLeft], MoveTraits.SPINS)
declareFormation([danceAroundCoupleOnLeft], Formations.EIGHT_COUPLE_RING)
