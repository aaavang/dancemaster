import { headerManager } from '../../header'
import { switchWithPartner } from './switchWithPartner'

export const fastSevensWithPartner = (): Promise<void> =>
  headerManager.keepTitle('Fast Sevens', async () => {
    await switchWithPartner()
    await switchWithPartner()
  })
