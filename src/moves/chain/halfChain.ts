import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { chain } from './chain'
import type { DanceMasterInstance, EndFacingType } from '../../types'

export const halfChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Half Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length / 2, 2, false, endFacing)
  headerManager.unfreeze()
}

export const reverseHalfChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Reverse Half Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length / 2, 2, true, endFacing)
  headerManager.unfreeze()
}

declareTraits([halfChain, reverseHalfChain], MoveTraits.SPINS)
