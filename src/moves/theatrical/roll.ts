import { Easings, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'
import type { DanceMasterInstance } from '../../types'

const ROLL_DISTANCE = 15

export const rollIn = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(
    danceMaster,
    [
      step(StepDirections.FORWARD, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
      step(StepDirections.BACK, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
    ],
    { title: 'Roll In' },
  )

export const rollOut = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(
    danceMaster,
    [
      step(StepDirections.BACK, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
      step(StepDirections.FORWARD, ROLL_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
    ],
    { title: 'Roll Out' },
  )
