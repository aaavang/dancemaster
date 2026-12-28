import { StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'
import { SIDESTEP_DISTANCE, oppositeSide } from './shared'
import type { DanceMasterInstance, LeftOrRight } from '../../types'

export const sidestep = (danceMaster: DanceMasterInstance, side: LeftOrRight): Promise<void> =>
  perform(
    danceMaster,
    [step(side, SIDESTEP_DISTANCE, { beats: 4 }), step(oppositeSide(side), SIDESTEP_DISTANCE, { beats: 4 })],
    { title: `Sidestep ${side}` },
  )

export const sidestepRight = (danceMaster: DanceMasterInstance): Promise<void> => sidestep(danceMaster, StepDirections.RIGHT)
export const sidestepLeft = (danceMaster: DanceMasterInstance): Promise<void> => sidestep(danceMaster, StepDirections.LEFT)
