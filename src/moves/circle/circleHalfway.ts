import { Directions } from '../../enums'
import { perform } from '../core/perform'
import { circleAround } from './circling'
import type { Direction } from '../../types'

const circleHalfway = (direction: Direction): Promise<void> =>
  perform(
    (dancer) => circleAround(dancer, direction, [{ quarters: 2, beats: 8 }]),
    { title: `Circle ${direction}` },
  )

export const circleLeftHalfway = (): Promise<void> => circleHalfway(Directions.LEFT)
export const circleRightHalfway = (): Promise<void> => circleHalfway(Directions.RIGHT)
