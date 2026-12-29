import { Formations, MoveTraits, Turns } from '../../enums'
import { starAndBack } from '../circle/star'
import { wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { drift, placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import { bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const RADIUS = 41

/**
 * The left dancers link right arms in the centre and then left arms, and finish between the other two of their trio.
 * The middle ones make room by moving to the left.
 */
export const leftsLinkArmsIntoMiddle = (): Promise<void> => {
  const trios = bothTrios()
  const middlePlaces = new Map(trios.map(({ left, center }) => [left, placeOf(center)]))
  return performParts([
    ...starAndBack(
      trios.map(({ left }) => left),
      { middle: positionManager.setCenter, radius: RADIUS },
      Turns.RIGHT,
      (dancer) => middlePlaces.get(dancer)!,
    ),
    ...trios.map(({ left, center }): [Dancer, Action[]] => {
      const { x, y, rotation } = placeOf(left)
      return [center, [wait(8), drift([{ x, y }], rotation, 4)]]
    }),
  ], { title: 'Link Arms in the Centre' })
}

declareTraits([leftsLinkArmsIntoMiddle], MoveTraits.SPINS, MoveTraits.LEAVES_SPOT)
declareFormation([leftsLinkArmsIntoMiddle], Formations.THREE_FACING_THREE)
