import { headerManager } from '../../header'
import { switchWithPartner } from '../partner/switchWithPartner'
import { clapThrice } from './clapThrice'
import { ringTheBell } from './ringTheBell'
import { stampAnimation } from './stamp'
import type { DanceMasterInstance } from '../../types'

export const stampAndClap = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Stamp and Clap')
  headerManager.freeze()
  await stampAnimation(danceMaster, 2)
  await clapThrice(danceMaster, 2)
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  await ringTheBell(danceMaster, 2)
  await clapThrice(danceMaster, 2)
  headerManager.unfreeze()
}
