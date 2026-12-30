import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { risingStep } from '../theatrical/risingStep'
import { switchWithCorner, switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and on past the next dancer, with a rising step after each */
export const extendedSides = (): Promise<void> =>
  inParts('Extended Sides', async (part) => {
    await part(switchWithPartner)
    await part(risingStep)
    await part(switchWithCorner)
    await part(risingStep)
  })

declareFormation([extendedSides], ...PARTNERS_SIDE_BY_SIDE)
