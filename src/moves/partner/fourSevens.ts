import { headerManager } from '../../header'
import { switchWithPartner } from './switchWithPartner'

/** Sidestep past your partner and back, twice, without any threes in between */
export const fourSevens = (): Promise<void> =>
  headerManager.keepTitle('Four Sevens', async () => {
    for (let i = 0; i < 4; i++) await switchWithPartner()
  })
