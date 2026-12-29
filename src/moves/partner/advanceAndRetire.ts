import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'

/** How far everyone goes forward in 4 beats, in full-size pixels */
export const ADVANCE_DISTANCE = 50

const forwardAndBack = (distance: number, { title, beats }: { title: string; beats: number }): Promise<void> =>
  perform(
    [
      step(StepDirections.FORWARD, distance, { beats }),
      step(StepDirections.BACK, distance, { beats }),
    ],
    { title },
  )

export const advanceAndRetire = (): Promise<void> => forwardAndBack(ADVANCE_DISTANCE, { title: 'Advance and Retire', beats: 4 })
/** Once towards the middle and back, in the time it takes to advance and retire twice */
export const slowAdvanceAndRetire = (): Promise<void> =>
  forwardAndBack(100, { title: 'Slow Advance and Retire', beats: 8 })
