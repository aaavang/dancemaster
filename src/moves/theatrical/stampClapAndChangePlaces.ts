import { headerManager } from '../../header'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { switchWithPartner } from '../partner/switchWithPartner'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { clapThrice } from './clapThrice'
import { stampAnimation } from './stamp'

/** Stamp and clap, twice, then sidestep past your partner. The same again to get back. */
export const stampClapAndChangePlaces = (): Promise<void> =>
  headerManager.keepTitle('Stamp and Clap', async () => {
    for (let i = 0; i < 2; i++) {
      await stampAnimation(2)
      await clapThrice(2)
      await stampAnimation(2)
      await clapThrice(2)
      await switchWithPartner()
      await twoThreesToTheRight()
    }
  })

declareFormation([stampClapAndChangePlaces], ...PARTNERS_SIDE_BY_SIDE)
