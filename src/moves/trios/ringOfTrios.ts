import { Formations, StepDirections } from '../../enums'
import { ringAndBackSteps } from '../circle/ringAndBack'
import { declareFormation } from '../core/defineMove'
import { evenRing } from '../core/floor'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import type { LeftOrRight } from '../../types'

const RADIUS = 140

const ringOfTrios = (first: LeftOrRight, title: string): Promise<void> => {
  const ring = { middle: positionManager.setCenter, radius: RADIUS }
  const headings = evenRing(Object.values(getDanceMaster().state.dancers), ring.middle)
  return perform((dancer) => ringAndBackSteps(dancer, ring, headings.get(dancer)!, { first, degrees: 60 }), { title })
}

/** Both trios join in one ring, sidestep one way and back, and fall back to their lines */
export const ringOfTriosToTheRight = () => ringOfTrios(StepDirections.RIGHT, 'Ring to the Right')
export const ringOfTriosToTheLeft = () => ringOfTrios(StepDirections.LEFT, 'Ring to the Left')

declareFormation([ringOfTriosToTheRight, ringOfTriosToTheLeft], Formations.THREE_FACING_THREE)
