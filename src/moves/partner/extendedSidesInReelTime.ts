import { chainBackToPartner } from '../chain/chainBackToPartner'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { MoveTraits } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { switchWithCorner, switchWithPartner } from './switchWithPartner'
import { fastTurnPartnerOnceByTheRight } from './turnOnce'

/** Extended sides for a reel: two threes instead of the rising step, then chain back and turn your partner in place */
export const extendedSidesInReelTime = (): Promise<void> =>
  inParts('Extended Sides', async (part) => {
    await part(switchWithPartner)
    await part(twoThreesToTheRight)
    await part(switchWithCorner)
    await part(twoThreesToTheRight)
    await part(chainBackToPartner)
    await part(fastTurnPartnerOnceByTheRight)
  })

declareTraits([extendedSidesInReelTime], MoveTraits.SPINS)

declareFormation([extendedSidesInReelTime], ...PARTNERS_SIDE_BY_SIDE)
