import { Formations, StepDirections } from '../../enums'
import { ringAndBackSteps } from '../circle/ringAndBack'
import { declareFormation } from '../core/defineMove'
import { evenRing } from '../core/floor'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'

const RADIUS = 130

/** Both lines join in one ring, sidestep to the left and back, and fall back to their lines */
export const ringFromLines = (): Promise<void> => {
  const ring = { middle: positionManager.setCenter, radius: RADIUS }
  const headings = evenRing(Object.values(getDanceMaster().state.dancers), ring.middle)
  return perform(
    (dancer) => ringAndBackSteps(dancer, ring, headings.get(dancer)!, { first: StepDirections.LEFT, degrees: 60 }),
    { title: 'Ring' },
  )
}

declareFormation([ringFromLines], Formations.THREE_COUPLE_LINES)
