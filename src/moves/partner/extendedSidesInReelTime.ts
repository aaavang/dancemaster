import { headerManager } from '../../header'
import { chainBackToPartner } from '../chain/chainBackToPartner'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { MoveTraits } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { switchWithCorner, switchWithPartner } from './switchWithPartner'
import { fastTurnPartnerOnceByTheRight } from './turnOnce'

/** Extended sides for a reel: two threes instead of the rising step, then chain back and turn your partner in place */
export const extendedSidesInReelTime = (): Promise<void> =>
  headerManager.keepTitle('Extended Sides', async () => {
    await switchWithPartner()
    await twoThreesToTheRight()
    await switchWithCorner()
    await twoThreesToTheRight()
    await chainBackToPartner()
    await fastTurnPartnerOnceByTheRight()
  })

declareTraits([extendedSidesInReelTime], MoveTraits.SPINS)

declareFormation([extendedSidesInReelTime], ...PARTNERS_SIDE_BY_SIDE)
