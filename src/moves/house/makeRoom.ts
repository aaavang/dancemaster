import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import type { Action } from '../core/actions'

const MAKE_ROOM_DISTANCE = 35

/** Step back to let other couples dance past in the middle, and in again at the end */
export const makeRoom = (beats: number): Action[] => [
  step(StepDirections.BACK, MAKE_ROOM_DISTANCE, { beats: beats / 8 }),
  step(StepDirections.BACK, 0, { beats: (beats * 6) / 8 }),
  step(StepDirections.FORWARD, MAKE_ROOM_DISTANCE, { beats: beats / 8 }),
]
