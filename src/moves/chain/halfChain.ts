import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { getDanceMaster } from '../core/registry'
import { chain } from './chain'
import type { EndFacingType } from '../../types'

const stepsHalfway = () => DancerLayouts[getDanceMaster().state.formation].length / 2

/** In a big set, with a bar and a half for everyone you meet */
export const slowHalfChain = (): Promise<void> =>
  chain({ title: 'Half Chain', numSteps: stepsHalfway(), beatsPerStep: 3, endFacing: EndFacing.PARTNER })

/** Chain half way around the set, giving right and left hands in turn, until you meet your partner */
export const halfChain = (endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain({ title: 'Half Chain', numSteps: stepsHalfway(), endFacing })

/** Chain half way around the set the other way, with the leads going clockwise, until you meet your partner */
export const reverseHalfChain = (endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain({ title: 'Reverse Half Chain', numSteps: stepsHalfway(), reverse: true, endFacing })

declareTraits([slowHalfChain, halfChain, reverseHalfChain], MoveTraits.SPINS)

declareFormation([halfChain, reverseHalfChain, slowHalfChain], ...PARTNERS_SIDE_BY_SIDE)
