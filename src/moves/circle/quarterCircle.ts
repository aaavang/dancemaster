import { Directions } from '../../enums'
import { perform } from '../core/perform'
import { circleAround } from './circling'
import type { DanceMasterInstance, Direction } from '../../types'

const quarterCircle = (danceMaster: DanceMasterInstance, direction: Direction): Promise<void> =>
  perform(
    danceMaster,
    (dancer) => circleAround(danceMaster, dancer, direction, [{ quarters: 1, beats: 4 }]),
    { title: `Quarter Circle ${direction}` },
  )

export const quarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<void> =>
  quarterCircle(danceMaster, Directions.LEFT)
export const quarterCircleRight = (danceMaster: DanceMasterInstance): Promise<void> =>
  quarterCircle(danceMaster, Directions.RIGHT)
