import { Directions, Formations } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { perform } from '../core/perform'
import { spotAfterQuarters } from '../core/spots'
import { circleAround } from './circling'
import type { Direction } from '../../types'

const quarterCircle = (direction: Direction): Promise<void> =>
  perform(
    (dancer) => circleAround(dancer, direction, [{ quarters: 1, beats: 4 }]),
    { title: `Quarter Circle ${direction}`, endsOn: (dancer) => spotAfterQuarters(dancer, direction, 1) },
  )

export const quarterCircleLeft = (): Promise<void> => quarterCircle(Directions.LEFT)
export const quarterCircleRight = (): Promise<void> => quarterCircle(Directions.RIGHT)

declareFormation(
  [quarterCircleLeft, quarterCircleRight],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.THREE_COUPLE_LINES,
  Formations.THREE_COUPLE_RING,
  Formations.SIX_COUPLE_RING,
  Formations.EIGHT_COUPLE_RING,
)
