import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'
import type { DanceMasterInstance } from '../../types'

const ADVANCE_DISTANCE = 50

export const advanceAndRetire = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(
    danceMaster,
    [
      step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: 4 }),
      step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: 4 }),
    ],
    { title: 'Advance and Retire' },
  )
