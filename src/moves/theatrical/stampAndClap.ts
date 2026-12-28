import { headerManager } from '../../header'
import { switchWithPartner } from '../partner/switchWithPartner'
import { clapThrice } from './clapThrice'
import { ringTheBell } from './ringTheBell'
import { stampAnimation } from './stamp'

export const stampAndClap = async (): Promise<void> => {
  headerManager.update('Stamp and Clap')
  headerManager.freeze()
  await stampAnimation(2)
  await clapThrice(2)
  await switchWithPartner()
  await switchWithPartner()
  await ringTheBell(2)
  await clapThrice(2)
  headerManager.unfreeze()
}
