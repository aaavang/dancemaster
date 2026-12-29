import { Formations, StepDirections } from '../../enums'
import { ringAndBackSteps } from '../circle/ringAndBack'
import { performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { evenRing, placeInRing } from '../core/floor'
import { positionManager } from '../core/positions'
import { headingBetween } from '../core/turn'
import { middleOf, pairsOfCouples } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Ring } from '../core/floor'
import type { Dancer, LeftOrRight } from '../../types'

// In full-size pixels: from the middle of the set to the middle of the small rings, and their radius
const RINGS_OUT = 195
const RADIUS = 80
const DEGREES_AROUND = 90

/** Every two couples join hands in a ring, sidestep to the left with two threes, and back again */
const handsRound = (coupleOn: LeftOrRight): Promise<void> => {
  const { setCenter } = positionManager
  return performParts(
    pairsOfCouples(coupleOn).flatMap(([a, b]) => {
      const [middleA, middleB] = [middleOf(a), middleOf(b)]
      const outward = headingBetween(setCenter, { x: (middleA.x + middleB.x) / 2, y: (middleA.y + middleB.y) / 2 })
      const ring: Ring = { middle: placeInRing({ middle: setCenter, radius: RINGS_OUT }, outward), radius: RADIUS }
      const headings = evenRing([a.lead, a.follow, b.lead, b.follow], ring.middle)
      return [...headings].map(([dancer, heading]): [Dancer, Action[]] => [
        dancer,
        ringAndBackSteps(dancer, ring, heading, { first: StepDirections.LEFT, degrees: DEGREES_AROUND }),
      ])
    }),
    { title: 'Hands Round' },
  )
}

export const handsRoundWithCoupleOnRight = (): Promise<void> => handsRound(StepDirections.RIGHT)
export const handsRoundWithCoupleOnLeft = (): Promise<void> => handsRound(StepDirections.LEFT)

declareFormation([handsRoundWithCoupleOnRight, handsRoundWithCoupleOnLeft], Formations.EIGHT_COUPLE_RING)
