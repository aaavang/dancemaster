import { headerManager } from '../../header'
import { faceCenter } from '../facing/faceCenter'
import { facePosition } from '../facing/facePosition'
import { goToPosition } from './goToPosition'
import type { DanceMasterInstance } from '../../types'

export const goHome = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Go Home')
  let timelines: (Promise<unknown> | undefined)[] = []
  for (const dancer of Object.values(danceMaster.state.dancers)) {
    dancer.turnedAround = false
  }

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    timelines.push(facePosition(danceMaster, dancer, dancer.role))
  }
  await Promise.all(timelines)
  timelines = []

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    timelines.push(goToPosition(danceMaster, dancer, dancer.role))
  }
  await Promise.all(timelines)

  await faceCenter(danceMaster)
  headerManager.resetCount()
  headerManager.clear()
}
