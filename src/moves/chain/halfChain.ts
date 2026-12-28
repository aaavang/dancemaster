import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { chain } from './chain'
import type { DanceMasterInstance, EndFacingType } from '../../types'

const stepsHalfway = (danceMaster: DanceMasterInstance) => DancerLayouts[danceMaster.state.formation].length / 2

export const halfChain = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain(danceMaster, { title: 'Half Chain', numSteps: stepsHalfway(danceMaster), endFacing })

export const reverseHalfChain = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain(danceMaster, { title: 'Reverse Half Chain', numSteps: stepsHalfway(danceMaster), reverse: true, endFacing })

declareTraits([halfChain, reverseHalfChain], MoveTraits.SPINS)
