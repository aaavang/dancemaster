import { headerManager } from '../../header'
import { switchWithPartner } from './switchWithPartner'

export const fastSevensWithPartner = async (): Promise<void> => {
  headerManager.update('Fast Sevens')
  headerManager.freeze()
  await switchWithPartner()
  await switchWithPartner()
  headerManager.unfreeze()
}
