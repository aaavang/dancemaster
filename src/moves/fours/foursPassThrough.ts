import { Formations, MoveTraits, StepDirections } from '../../enums'
import { step, travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { FOURS_DISTANCE, FOURS_SPACING, bothLines } from './line'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const ADVANCE_DISTANCE = 50
// One line keeps this far to their left to go under the other's arches, and the other a little to theirs
const [GOING_UNDER, MAKING_ARCHES] = [62, 6]

/**
 * Lines advance and retire. Then the one facing up makes arches for the other to go under, with one dancer under each
 * and one around the outside. They finish ready to meet someone new.
 */
export const foursPassThrough = (): Promise<void> => {
  const [top, bottom] = bothLines()
  return performParts([[top, GOING_UNDER] as const, [bottom, MAKING_ARCHES] as const].flatMap(([line, toTheLeft]) =>
    line.dancers.map((dancer, i): [Dancer, Action[]] => {
      const x = (i - 1.5) * FOURS_SPACING
      return [dancer, [
        step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: 4 }),
        step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: 4 }),
        travel([line.at(-45, x - toTheLeft), line.at(45, x - toTheLeft), line.at(FOURS_DISTANCE, x)], {
          beats: 8,
          endFacing: line.heading,
        }),
      ]]
    }),
  ), { title: 'Advance, Retire and Pass Through' })
}

declareTraits([foursPassThrough], MoveTraits.LEAVES_SPOT)
declareFormation([foursPassThrough], Formations.FOUR_FACING_FOUR)
