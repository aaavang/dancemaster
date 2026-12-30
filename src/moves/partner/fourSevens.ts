import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and back, twice, without any threes in between */
export const fourSevens = (): Promise<void> =>
  inParts('Four Sevens', async (part) => {
    for (let i = 0; i < 4; i++) await part(switchWithPartner)
  })

declareFormation([fourSevens], ...PARTNERS_SIDE_BY_SIDE)
