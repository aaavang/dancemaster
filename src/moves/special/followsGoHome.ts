import { Role } from '../../enums'
import { isActive } from '../core/isActive'
import { getDanceMaster } from '../core/registry'
import { faceCenter } from '../facing/faceCenter'
import { facePosition } from '../facing/facePosition'
import { goToPosition } from './goToPosition'

export const followsGoHome = async (): Promise<void> => {
  const dancers = Object.values(getDanceMaster().state.dancers)
  let timelines: (Promise<unknown> | undefined)[] = []
  for (const dancer of dancers) {
    if (!isActive(dancer, Role.FOLLOW)) continue
    dancer.turnedAround = false
  }

  for (const dancer of dancers) {
    if (!isActive(dancer, Role.FOLLOW)) continue
    timelines.push(facePosition(dancer, dancer.role, 1))
  }
  await Promise.all(timelines)
  timelines = []

  for (const dancer of dancers) {
    if (!isActive(dancer, Role.FOLLOW)) continue
    timelines.push(goToPosition(dancer, dancer.role))
  }
  await Promise.all(timelines)

  await faceCenter()
}
