import { Directions } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER } from '../core/formationSets'
import { perform } from '../core/perform'
import { spotAfterQuarters } from '../core/spots'
import { circleAround } from './circling'
import type { Direction } from '../../types'

/** Everyone sidesteps half way around the set in 8 beats, into the places opposite */
const circleHalfway = (direction: Direction): Promise<void> =>
  perform(
    (dancer) => circleAround(dancer, direction, [{ quarters: 2, beats: 8 }]),
    { title: `Circle ${direction}`, endsOn: (dancer) => spotAfterQuarters(dancer, direction, 2) },
  )

export const circleLeftHalfway = (): Promise<void> => circleHalfway(Directions.LEFT)
export const circleRightHalfway = (): Promise<void> => circleHalfway(Directions.RIGHT)

declareFormation([circleLeftHalfway, circleRightHalfway], ...ROOM_TO_TURN_CORNER)
