import { headerManager } from '../../header'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { switchWithPartner } from '../partner/switchWithPartner'
import { clapThrice } from './clapThrice'
import { ringTheBell } from './ringTheBell'
import { stampAnimation } from './stamp'

export const stampAndClap = (): Promise<void> =>
  headerManager.keepTitle('Stamp and Clap', async () => {
    await stampAnimation(2)
    await clapThrice(2)
    await switchWithPartner()
    await switchWithPartner()
    await ringTheBell(2)
    await clapThrice(2)
  })

declareFormation([stampAndClap], ...PARTNERS_SIDE_BY_SIDE)
