import { Formations, MoveTraits, StepDirections } from '../../enums'
import { step, travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { TRIO_DISTANCE, TRIO_SPACING, bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const PASSING_DISTANCE = 34
const ADVANCE_DISTANCE = 50

/** Trios advance, retire and pass through each other, right shoulder to right. They finish ready to meet someone new. */
export const triosPassThrough = (): Promise<void> =>
  performParts(
    bothTrios().flatMap(({ left, center, right, at, heading }) =>
      ([[left, -1], [center, 0], [right, 1]] as const).map(([dancer, place]): [Dancer, Action[]] => {
        const x = place * TRIO_SPACING
        const onTheWay = (ahead: number) => at(ahead, x - PASSING_DISTANCE)
        return [dancer, [
          step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: 4 }),
          step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: 4 }),
          travel([onTheWay(-45), onTheWay(45), at(TRIO_DISTANCE, x)], { beats: 8, endFacing: heading(0) }),
        ]]
      }),
    ),
    { title: 'Advance, Retire and Pass Through' },
  )

declareTraits([triosPassThrough], MoveTraits.LEAVES_SPOT)
declareFormation([triosPassThrough], Formations.THREE_FACING_THREE)
