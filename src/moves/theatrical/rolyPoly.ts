import { Formations, MoveTraits } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { switchWithPartner } from '../partner/switchWithPartner'
import { followsAdvanceWithStomps, leadsAdvanceWithStomps } from './advanceWithStomps'
import { clapThrice } from './clapThrice'
import { fullTurnInPlace } from './fullTurnInPlace'
import { rollIn, rollOut } from './roll'
import { singleClap } from './singleClap'

export const rolyPoly = (): Promise<void> =>
  inParts('Roly Poly', async (part) => {
    // 2 counts roll in
    await part(rollIn)
    // 2 counts roll out
    await part(rollOut)
    // 2 counts full turn in place (360°)
    await part('fullTurnInPlace', () => fullTurnInPlace(2))
    // 2 count single clap
    await part('singleClap', () => singleClap(2))
    // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
    await part(leadsAdvanceWithStomps)
    // 2 counts with 3 equally spaced claps
    await part('clapThrice', () => clapThrice(2))
    // 4 counts switch with partner, 4 counts switch back
    await part(switchWithPartner)
    await part(switchWithPartner)
    // face center before follows repeat
    await part(rollIn)
    // 2 counts roll out
    await part(rollOut)
    // 2 counts full turn in place (360°)
    await part('fullTurnInPlace', () => fullTurnInPlace(2))
    // 2 count single clap
    await part('singleClap', () => singleClap(2))
    // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
    await part(followsAdvanceWithStomps)
    // 2 counts with 3 equally spaced claps
    await part('clapThrice', () => clapThrice(2))
    // 4 counts switch with partner, 4 counts switch back
    await part(switchWithPartner)
    await part(switchWithPartner)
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
