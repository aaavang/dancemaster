import { headerManager } from '../../header'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and straight back again, without any threes in between */
export const fastSevensWithPartner = (): Promise<void> =>
  headerManager.keepTitle('Fast Sevens', async () => {
    await switchWithPartner()
    await switchWithPartner()
  })

declareFormation([fastSevensWithPartner], ...PARTNERS_SIDE_BY_SIDE)
