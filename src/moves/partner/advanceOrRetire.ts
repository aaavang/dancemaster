import { MoveTraits, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { ADVANCE_DISTANCE } from './advanceAndRetire'

const BEATS = 4

/** The first half of advancing and retiring: everyone goes forward in 4 beats, and stays there */
export const advance = (): Promise<void> =>
  perform([step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: BEATS })], { title: 'Advance' })

/** The second half of advancing and retiring: everyone goes backward in 4 beats, without turning around */
export const retire = (): Promise<void> =>
  perform([step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: BEATS })], { title: 'Retire' })

declareTraits([advance, retire], MoveTraits.LEAVES_SPOT)
