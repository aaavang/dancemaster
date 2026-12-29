import { headerManager } from '../../header'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { risingStep } from '../theatrical/risingStep'
import { switchWithCorner, switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and on past the next dancer, with a rising step after each */
export const extendedSides = (): Promise<void> =>
  headerManager.keepTitle('Extended Sides', async () => {
    await switchWithPartner()
    await risingStep()
    await switchWithCorner()
    await risingStep()
  })

declareFormation([extendedSides], ...PARTNERS_SIDE_BY_SIDE)
