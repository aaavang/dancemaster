import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { switchWithPartner } from '../partner/switchWithPartner'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { clapThrice } from './clapThrice'
import { stampAnimation } from './stamp'

/** Stamp and clap, twice, then sidestep past your partner. The same again to get back. */
export const stampClapAndChangePlaces = (): Promise<void> =>
  inParts('Stamp and Clap', async (part) => {
    for (let i = 0; i < 2; i++) {
      await part('stamp', () => stampAnimation(2))
      await part('clapThrice', () => clapThrice(2))
      await part('stamp', () => stampAnimation(2))
      await part('clapThrice', () => clapThrice(2))
      await part(switchWithPartner)
      await part(twoThreesToTheRight)
    }
  })

declareFormation([stampClapAndChangePlaces], ...PARTNERS_SIDE_BY_SIDE)
