import { headerManager } from '../../header'
import { switchWithPartner } from '../partner/switchWithPartner'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { beatKnees } from './beatKnees'
import { clapTwice } from './clapTwice'

/** Beat your knees and clap, twice, then sidestep past your partner. Repeat to get back. */
export const ringingTheBells = async (): Promise<void> => {
  headerManager.update('Ringing the Bells')
  headerManager.freeze()
  for (let i = 0; i < 2; i++) {
    await beatKnees()
    await clapTwice()
    await beatKnees()
    await clapTwice()
    await switchWithPartner()
    await twoThreesToTheRight()
  }
  headerManager.unfreeze()
}
