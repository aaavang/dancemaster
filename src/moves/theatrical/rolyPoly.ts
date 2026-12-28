import { headerManager } from '../../header'
import { switchWithPartner } from '../partner/switchWithPartner'
import { followsAdvanceWithStomps, leadsAdvanceWithStomps } from './advanceWithStomps'
import { clapThrice } from './clapThrice'
import { fullTurnInPlace } from './fullTurnInPlace'
import { rollIn, rollOut } from './roll'
import { singleClap } from './singleClap'
import type { DanceMasterInstance } from '../../types'

export const rolyPoly = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Roly Poly')
  headerManager.freeze()
  // 2 counts roll in
  await rollIn(danceMaster)
  // 2 counts roll out
  await rollOut(danceMaster)
  // 2 counts full turn in place (360°)
  await fullTurnInPlace(danceMaster, 2)
  // 2 count single clap
  await singleClap(danceMaster, 2)
  // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
  await leadsAdvanceWithStomps(danceMaster)
  // 2 counts with 3 equally spaced claps
  await clapThrice(danceMaster, 2)
  // 4 counts switch with partner, 4 counts switch back
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  // face center before follows repeat
  await rollIn(danceMaster)
  // 2 counts roll out
  await rollOut(danceMaster)
  // 2 counts full turn in place (360°)
  await fullTurnInPlace(danceMaster, 2)
  // 2 count single clap
  await singleClap(danceMaster, 2)
  // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
  await followsAdvanceWithStomps(danceMaster)
  // 2 counts with 3 equally spaced claps
  await clapThrice(danceMaster, 2)
  // 4 counts switch with partner, 4 counts switch back
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  headerManager.unfreeze()
}
