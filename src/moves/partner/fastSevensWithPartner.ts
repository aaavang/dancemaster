import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and straight back again, without any threes in between */
export const fastSevensWithPartner = (): Promise<void> =>
  inParts('Fast Sevens', async (part) => {
    await part(switchWithPartner)
    await part(switchWithPartner)
  })

declareFormation([fastSevensWithPartner], ...PARTNERS_SIDE_BY_SIDE)
