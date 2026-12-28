import { Directions } from '../../enums'
import { perform } from '../core/perform'
import { circleAround } from './circling'
import type { Direction } from '../../types'

const quarterCircle = (direction: Direction): Promise<void> =>
  perform(
    (dancer) => circleAround(dancer, direction, [{ quarters: 1, beats: 4 }]),
    { title: `Quarter Circle ${direction}` },
  )

export const quarterCircleLeft = (): Promise<void> => quarterCircle(Directions.LEFT)
export const quarterCircleRight = (): Promise<void> => quarterCircle(Directions.RIGHT)
