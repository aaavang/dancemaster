import { headerManager } from '../../header'
import { getDanceMaster } from '../core/registry'
import { faceCenter } from '../facing/faceCenter'
import { facePosition } from '../facing/facePosition'
import { goToPosition } from './goToPosition'

/** Everyone turns towards their own place, walks there and faces the centre, wherever they were */
export const goHome = async (): Promise<void> => {
  headerManager.update('Go Home')
  const dancers = Object.values(getDanceMaster().state.dancers)
  let timelines: (Promise<unknown> | undefined)[] = []
  for (const dancer of dancers) {
    dancer.turnedAround = false
  }

  for (const dancer of dancers) {
    timelines.push(facePosition(dancer, dancer.role))
  }
  await Promise.all(timelines)
  timelines = []

  for (const dancer of dancers) {
    timelines.push(goToPosition(dancer, dancer.role))
  }
  await Promise.all(timelines)

  await faceCenter()
  headerManager.resetCount()
  headerManager.clear()
}
