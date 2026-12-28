import { Easings, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'

const ROLL_DISTANCE = 15

export const rollIn = (): Promise<void> =>
  perform(
    [
      step(StepDirections.FORWARD, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
      step(StepDirections.BACK, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
    ],
    { title: 'Roll In' },
  )

export const rollOut = (): Promise<void> =>
  perform(
    [
      step(StepDirections.BACK, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
      step(StepDirections.FORWARD, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
    ],
    { title: 'Roll Out' },
  )
