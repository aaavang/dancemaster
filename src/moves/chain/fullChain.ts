import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { chain } from './chain'
import type { DanceMasterInstance, EndFacingType } from '../../types'

export const fullChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length, 2, false, endFacing)
  headerManager.unfreeze()
}

export const reverseFullChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Reverse Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length, 2, true, endFacing)
  headerManager.unfreeze()
}

export const fullChainInBeats = async (danceMaster: DanceMasterInstance, totalBeats: number, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length, totalBeats / layout.length, false, endFacing)
  headerManager.unfreeze()
}

declareTraits([fullChain, reverseFullChain], MoveTraits.SPINS)
