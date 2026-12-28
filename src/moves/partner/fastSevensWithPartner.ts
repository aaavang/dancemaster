import { headerManager } from '../../header'
import { switchWithPartner } from './switchWithPartner'
import type { DanceMasterInstance } from '../../types'

export const fastSevensWithPartner = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Fast Sevens')
  headerManager.freeze()
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  headerManager.unfreeze()
}
