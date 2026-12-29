import { Couples, Formations, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { twoThreesSteps } from '../steps/shared'

const ADVANCE_DISTANCE = 100

/** The top couples advance and retire twice. The side couples do it once, coming in while the tops go back. */
export const topsAndSidesAdvanceAndRetire = (): Promise<void> => {
  const advance = step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: 4 })
  const retire = step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: 4 })
  const markTime = twoThreesSteps(StepDirections.RIGHT)
  return perform(
    (dancer) =>
      isActive(dancer, Couples.TOPS)
        ? [advance, retire, advance, retire]
        : [...markTime, advance, retire, ...markTime],
    { title: 'Tops and Sides Advance and Retire' },
  )
}

declareFormation([topsAndSidesAdvanceAndRetire], Formations.EIGHT_HAND_SQUARE)
