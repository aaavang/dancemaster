import { Role } from '../../enums'
import { isActive } from '../core/isActive'
import { faceCenter } from '../facing/faceCenter'
import { facePosition } from '../facing/facePosition'
import { goToPosition } from './goToPosition'
import type { DanceMasterInstance } from '../../types'

export const followsGoHome = async (danceMaster: DanceMasterInstance): Promise<void> => {
  let timelines: (Promise<unknown> | undefined)[] = []
  for (const dancer of Object.values(danceMaster.state.dancers)) {
    if (!isActive(dancer, Role.FOLLOW)) continue
    dancer.turnedAround = false
  }

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    if (!isActive(dancer, Role.FOLLOW)) continue
    timelines.push(facePosition(danceMaster, dancer, dancer.role, 1))
  }
  await Promise.all(timelines)
  timelines = []

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    if (!isActive(dancer, Role.FOLLOW)) continue
    timelines.push(goToPosition(danceMaster, dancer, dancer.role))
  }
  await Promise.all(timelines)

  await faceCenter(danceMaster)
}
