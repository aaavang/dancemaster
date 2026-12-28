import { Easings, StepDirections } from '../../enums'
import { step } from '../core/actions'
import type { LeftOrRight } from '../../types'
import type { Action } from '../core/actions'

export const SIDESTEP_DISTANCE = 100
const TWO_THREES_DISTANCE = 10

export const oppositeSide = (side: LeftOrRight): LeftOrRight =>
  side === StepDirections.LEFT ? StepDirections.RIGHT : StepDirections.LEFT

export const twoThreesSteps = (side: LeftOrRight): Action[] => {
  const otherSide = oppositeSide(side)
  const timing = { beats: 1, easing: Easings.SNAPPY }
  return [
    step(side, TWO_THREES_DISTANCE, timing),
    step(otherSide, TWO_THREES_DISTANCE, timing),
    step(otherSide, TWO_THREES_DISTANCE, timing),
    step(side, TWO_THREES_DISTANCE, timing),
  ]
}
