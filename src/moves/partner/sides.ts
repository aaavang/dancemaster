import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { risingStep } from '../theatrical/risingStep'
import { switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and back, with a rising step after each */
export const sides = (): Promise<void> =>
  inParts('Sides', async (part) => {
    await part(switchWithPartner)
    await part(risingStep)
    await part(switchWithPartner)
    await part(risingStep)
  })

declareFormation([sides], ...PARTNERS_SIDE_BY_SIDE)
