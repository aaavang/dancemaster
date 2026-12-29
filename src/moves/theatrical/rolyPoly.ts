import { Formations, MoveTraits } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation, declareTraits } from '../core/defineMove'
import { switchWithPartner } from '../partner/switchWithPartner'
import { followsAdvanceWithStomps, leadsAdvanceWithStomps } from './advanceWithStomps'
import { clapThrice } from './clapThrice'
import { fullTurnInPlace } from './fullTurnInPlace'
import { rollIn, rollOut } from './roll'
import { singleClap } from './singleClap'

export const rolyPoly = (): Promise<void> =>
  headerManager.keepTitle('Roly Poly', async () => {
    // 2 counts roll in
    await rollIn()
    // 2 counts roll out
    await rollOut()
    // 2 counts full turn in place (360°)
    await fullTurnInPlace(2)
    // 2 count single clap
    await singleClap(2)
    // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
    await leadsAdvanceWithStomps()
    // 2 counts with 3 equally spaced claps
    await clapThrice(2)
    // 4 counts switch with partner, 4 counts switch back
    await switchWithPartner()
    await switchWithPartner()
    // face center before follows repeat
    await rollIn()
    // 2 counts roll out
    await rollOut()
    // 2 counts full turn in place (360°)
    await fullTurnInPlace(2)
    // 2 count single clap
    await singleClap(2)
    // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
    await followsAdvanceWithStomps()
    // 2 counts with 3 equally spaced claps
    await clapThrice(2)
    // 4 counts switch with partner, 4 counts switch back
    await switchWithPartner()
    await switchWithPartner()
  })

// Everyone spins all the way around in two beats
declareTraits([rolyPoly], MoveTraits.FAST_TURNS)

declareFormation(
  [rolyPoly],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.SIX_COUPLE_RING,
  Formations.EIGHT_COUPLE_RING,
)
