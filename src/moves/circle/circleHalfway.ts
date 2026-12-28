import { Directions } from '../../enums'
import { perform } from '../core/perform'
import { circleAround } from './circling'
import type { DanceMasterInstance, Direction } from '../../types'

const circleHalfway = (danceMaster: DanceMasterInstance, direction: Direction): Promise<void> =>
  perform(
    danceMaster,
    (dancer) => circleAround(danceMaster, dancer, direction, [{ quarters: 2, beats: 8 }]),
    { title: `Circle ${direction}` },
  )

export const circleLeftHalfway = (danceMaster: DanceMasterInstance): Promise<void> =>
  circleHalfway(danceMaster, Directions.LEFT)
export const circleRightHalfway = (danceMaster: DanceMasterInstance): Promise<void> =>
  circleHalfway(danceMaster, Directions.RIGHT)
