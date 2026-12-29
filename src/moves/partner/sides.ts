import { headerManager } from '../../header'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { risingStep } from '../theatrical/risingStep'
import { switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and back, with a rising step after each */
export const sides = (): Promise<void> =>
  headerManager.keepTitle('Sides', async () => {
    await switchWithPartner()
    await risingStep()
    await switchWithPartner()
    await risingStep()
  })

declareFormation([sides], ...PARTNERS_SIDE_BY_SIDE)
