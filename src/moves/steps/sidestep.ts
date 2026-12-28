import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'
import { SIDESTEP_DISTANCE, oppositeSide } from './shared'
import type { LeftOrRight } from '../../types'

export const sidestep = (side: LeftOrRight): Promise<void> =>
  perform(
    [step(side, SIDESTEP_DISTANCE, { beats: 4 }), step(oppositeSide(side), SIDESTEP_DISTANCE, { beats: 4 })],
    { title: `Sidestep ${side}` },
  )

export const sidestepRight = (): Promise<void> => sidestep(StepDirections.RIGHT)
export const sidestepLeft = (): Promise<void> => sidestep(StepDirections.LEFT)
