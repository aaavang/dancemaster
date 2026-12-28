import { headerManager } from '../../header'
import { risingStep } from '../theatrical/risingStep'
import { switchWithCorner, switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and on past the next dancer, with a rising step after each */
export const extendedSides = (): Promise<void> =>
  headerManager.keepTitle('Extended Sides', async () => {
    await switchWithPartner()
    await risingStep()
    await switchWithCorner()
    await risingStep()
  })
