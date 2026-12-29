import { MoveTraits } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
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
