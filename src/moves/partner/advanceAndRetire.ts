import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'

const forwardAndBack = (distance: number, { title, beats }: { title: string; beats: number }): Promise<void> =>
  perform(
    [
      step(StepDirections.FORWARD, distance, { beats }),
      step(StepDirections.BACK, distance, { beats }),
    ],
    { title },
  )

export const advanceAndRetire = (): Promise<void> => forwardAndBack(50, { title: 'Advance and Retire', beats: 4 })
/** Once towards the middle and back, in the time it takes to advance and retire twice */
export const slowAdvanceAndRetire = (): Promise<void> =>
  forwardAndBack(100, { title: 'Slow Advance and Retire', beats: 8 })
