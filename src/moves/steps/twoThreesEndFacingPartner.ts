import { EndFacing, StepDirections } from '../../enums'
import { face, together } from '../core/actions'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { DanceMasterInstance, LeftOrRight } from '../../types'

const twoThreesEndFacingPartner = (danceMaster: DanceMasterInstance, side: LeftOrRight): Promise<void> =>
  perform(danceMaster, [together(twoThreesSteps(side), [face(EndFacing.PARTNER, { beats: 2 })])], {
    title: 'Two Threes, End Facing Partner',
  })

export const twoThreesToTheRightEndFacingPartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesEndFacingPartner(danceMaster, StepDirections.RIGHT)
export const twoThreesToTheLeftEndFacingPartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  twoThreesEndFacingPartner(danceMaster, StepDirections.LEFT)
