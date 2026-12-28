import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { getDanceMaster } from '../core/registry'
import { chain } from './chain'
import type { EndFacingType } from '../../types'

const stepsHalfway = () => DancerLayouts[getDanceMaster().state.formation].length / 2

export const halfChain = (endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain({ title: 'Half Chain', numSteps: stepsHalfway(), endFacing })

export const reverseHalfChain = (endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain({ title: 'Reverse Half Chain', numSteps: stepsHalfway(), reverse: true, endFacing })

declareTraits([halfChain, reverseHalfChain], MoveTraits.SPINS)
