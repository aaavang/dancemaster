import { Formations, MoveTraits, Turns } from '../../enums'
import { travel, turn, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { drift, placeOf } from '../core/floor'
import { TRIO_DISTANCE, TRIO_SPACING, bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const LOOP_RADIUS = 80
const MAKING_ROOM = 12

/**
 * The middle dancers make an arch with the one on their right. The left one goes in front of them, under it and back
 * behind them, and they turn under it themselves. Then the right one does the same, and then the left one again.
 */
export const triosArches = (): Promise<void> =>
  performParts(bothTrios().flatMap(({ left, center, right, at, heading }): [Dancer, Action[]][] => {
    /** Around the middle dancer and back, from the side given by `sign` */
    const goUnder = (sign: 1 | -1): Action =>
      travel(
        [135, 90, 45, 0, -45, -90, -135].map((degrees) => {
          const radians = (degrees * Math.PI) / 180
          return at(-TRIO_DISTANCE + LOOP_RADIUS * Math.sin(radians), -sign * LOOP_RADIUS * Math.cos(radians))
        }).concat([at(-TRIO_DISTANCE, sign * TRIO_SPACING)]),
        { beats: 4, endFacing: heading(0) },
      )
    const makeRoom = (sign: 1 | -1): Action[] => [
      travel([at(-TRIO_DISTANCE, sign * (TRIO_SPACING + MAKING_ROOM))], { beats: 1, keepFacing: true }),
      wait(2),
      travel([at(-TRIO_DISTANCE, sign * TRIO_SPACING)], { beats: 1, keepFacing: true }),
    ]
    const settle = (dancer: Dancer) => drift([placeOf(dancer)], placeOf(dancer).rotation, 4)
    const turnUnder = (direction: typeof Turns.LEFT | typeof Turns.RIGHT) =>
      turn(direction, 360, { beats: 4, fullTurn: true })
    return [
      [left, [goUnder(-1), ...makeRoom(-1), goUnder(-1), settle(left)]],
      [center, [turnUnder(Turns.RIGHT), turnUnder(Turns.LEFT), turnUnder(Turns.RIGHT), settle(center)]],
      [right, [...makeRoom(1), goUnder(1), ...makeRoom(1), settle(right)]],
    ]
  }), { title: 'Arches' })

declareTraits([triosArches], MoveTraits.SPINS)
declareFormation([triosArches], Formations.THREE_FACING_THREE)
