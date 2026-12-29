import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

/** Partners step apart to let someone through between them, and together again at the end */
export const makeWay = (dancer: Dancer, { beats, distance }: { beats: number; distance: number }): Action[] => {
  // The lead's place is on the left
  const isLead = getDanceMaster().isLead(spotOf(dancer))
  const [away, back] = isLead
    ? [StepDirections.LEFT, StepDirections.RIGHT]
    : [StepDirections.RIGHT, StepDirections.LEFT]
  return [
    step(away, distance, { beats: 1 }),
    step(away, 0, { beats: beats - 2 }),
    step(back, distance, { beats: 1 }),
  ]
}
