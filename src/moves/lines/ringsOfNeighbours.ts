import { Formations, StepDirections } from '../../enums'
import { ringAndBackSteps } from '../circle/ringAndBack'
import { declareFormation } from '../core/defineMove'
import { evenRing } from '../core/floor'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { middleOfNeighbours } from './neighbours'
import type { Dancer, LeftOrRight } from '../../types'

const RADIUS = 95

/** Every two couples in the lines sidestep around in a ring, and back again */
const ringsOfNeighbours = (first: LeftOrRight, title: string): Promise<void> => {
  const everyone = Object.values(getDanceMaster().state.dancers)
  const isSamePoint = (a: Dancer, b: Dancer) => Math.abs(middleOfNeighbours(a).x - middleOfNeighbours(b).x) < 1
  return perform(
    (dancer) => {
      const ring = { middle: middleOfNeighbours(dancer), radius: RADIUS }
      const heading = evenRing(everyone.filter((other) => isSamePoint(dancer, other)), ring.middle).get(dancer)!
      return ringAndBackSteps(dancer, ring, heading, { first, degrees: 90 })
    },
    { title },
  )
}

export const ringsOfNeighboursToTheRight = () => ringsOfNeighbours(StepDirections.RIGHT, 'Rings to the Right')
export const ringsOfNeighboursToTheLeft = () => ringsOfNeighbours(StepDirections.LEFT, 'Rings to the Left')

declareFormation(
  [ringsOfNeighboursToTheRight, ringsOfNeighboursToTheLeft],
  Formations.ALTERNATING_LINES, Formations.TWO_COUPLE_LINES,
)
