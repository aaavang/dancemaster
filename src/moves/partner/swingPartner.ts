import { EndFacing, MoveTraits, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { turnPartnerHalfway } from './turnPartnerHalfway'
import type { DanceMasterInstance, EndFacingType } from '../../types'

export const swingPartner = async (
  danceMaster: DanceMasterInstance,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
): Promise<void> => {
  headerManager.update('Swing Partner')
  headerManager.freeze()
  await turnPartnerHalfway(danceMaster, Turns.RIGHT)
  await turnPartnerHalfway(danceMaster, Turns.RIGHT)
  await turnPartnerHalfway(danceMaster, Turns.RIGHT)
  await turnPartnerHalfway(danceMaster, Turns.RIGHT, endFacing)
  headerManager.unfreeze()
}

export const swingPartnerEndFacingCenter = async (danceMaster: DanceMasterInstance): Promise<void> => {
  return swingPartner(danceMaster, EndFacing.CENTER)
}

declareTraits([swingPartner, swingPartnerEndFacingCenter], MoveTraits.SPINS)
