import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'

const ADVANCE_DISTANCE = 50

export const advanceAndRetire = (): Promise<void> =>
  perform(
    [
      step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: 4 }),
      step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: 4 }),
    ],
    { title: 'Advance and Retire' },
  )
