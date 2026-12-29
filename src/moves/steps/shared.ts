import { Easings, StepDirections } from '../../enums'
import { step } from '../core/actions'
import type { LeftOrRight } from '../../types'
import type { Action } from '../core/actions'

export const SIDESTEP_DISTANCE = 100
const THREE_DISTANCE = 10

export const oppositeSide = (side: LeftOrRight): LeftOrRight =>
  side === StepDirections.LEFT ? StepDirections.RIGHT : StepDirections.LEFT

/** One three on the spot, in 2 beats: a little to one side and back */
export const singleThreeSteps = (side: LeftOrRight): Action[] => {
  const timing = { beats: 1, easing: Easings.SNAPPY }
  return [step(side, THREE_DISTANCE, timing), step(oppositeSide(side), THREE_DISTANCE, timing)]
}

export const twoThreesSteps = (side: LeftOrRight): Action[] => [
  ...singleThreeSteps(side),
  ...singleThreeSteps(oppositeSide(side)),
]
