import { Directions } from '../../enums'
import { headerManager } from '../../header'
import { quarterCircle } from './quarterCircle'
import type { DanceMasterInstance, Direction } from '../../types'

const circleHalfway = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
): Promise<void> => {
  headerManager.update(`Circle ${direction}`)
  await quarterCircle(danceMaster, direction)
  await quarterCircle(danceMaster, direction)
}

export const circleLeftHalfway = (danceMaster: DanceMasterInstance): Promise<void> =>
  circleHalfway(danceMaster, Directions.LEFT)
export const circleRightHalfway = (danceMaster: DanceMasterInstance): Promise<void> =>
  circleHalfway(danceMaster, Directions.RIGHT)
