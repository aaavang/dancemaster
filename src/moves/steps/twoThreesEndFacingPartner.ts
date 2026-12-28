import { EndFacing, StepDirections } from '../../enums'
import { face, together } from '../core/actions'
import { perform } from '../core/perform'
import { twoThreesSteps } from './shared'
import type { LeftOrRight } from '../../types'

const twoThreesEndFacingPartner = (side: LeftOrRight): Promise<void> =>
  perform([together(twoThreesSteps(side), [face(EndFacing.PARTNER, { beats: 2 })])], {
    title: 'Two Threes, End Facing Partner',
  })

export const twoThreesToTheRightEndFacingPartner = (): Promise<void> => twoThreesEndFacingPartner(StepDirections.RIGHT)
export const twoThreesToTheLeftEndFacingPartner = (): Promise<void> => twoThreesEndFacingPartner(StepDirections.LEFT)
