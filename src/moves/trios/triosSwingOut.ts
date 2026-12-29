import { Formations, MoveTraits, Turns } from '../../enums'
import { together, travel, turn } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { drift, joinRing, placeInRing } from '../core/floor'
import { TRIO_DISTANCE, TRIO_SPACING, bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer, Point } from '../../types'

const [JOINING_BEATS, SWING_BEATS, FINISHING_BEATS] = [2, 12, 2]
const RADIUS = 52
// How far the middle of each ring keeps from the middle of the set as they pass, and from it at the ends
const [PASSING_DISTANCE, END_DISTANCE] = [105, 140]
const POINTS_PER_BEAT = 3
const DEGREES = 450

/**
 * Each trio joins in a ring. The rings turn clockwise as they swing out around each other to the other side, where they
 * open into lines, ready to meet someone new. The middle dancer finishes on the left.
 */
export const triosSwingOut = (): Promise<void> =>
  performParts(bothTrios().flatMap(({ left, center, right, at, heading }): [Dancer, Action[]][] => {
    /** Where the middle of the ring is after part (0 to 1) of the way, going out to the right */
    const middleAt = (progress: number): Point => at(
      -END_DISTANCE * Math.cos(Math.PI * progress),
      PASSING_DISTANCE * Math.sin(Math.PI * progress),
    )
    // The middle one starts at the back of the ring
    const dance = (dancer: Dancer, degreesAfterMiddleOne: number, endPlace: number): [Dancer, Action[]] => {
      const start = heading(180) + degreesAfterMiddleOne
      const points = Array.from({ length: SWING_BEATS * POINTS_PER_BEAT }, (_, i) => {
        const progress = (i + 1) / (SWING_BEATS * POINTS_PER_BEAT)
        return placeInRing({ middle: middleAt(progress), radius: RADIUS }, start + DEGREES * progress)
      })
      return [dancer, [
        joinRing({ middle: middleAt(0), radius: RADIUS }, start, { beats: JOINING_BEATS }),
        together(
          [travel(points, { beats: SWING_BEATS, keepFacing: true, sameTimeEach: true })],
          [turn(Turns.RIGHT, DEGREES, { beats: SWING_BEATS, fullTurn: true })],
        ),
        drift([at(TRIO_DISTANCE, endPlace * TRIO_SPACING)], heading(0), FINISHING_BEATS),
      ]]
    }
    return [dance(center, 0, -1), dance(left, 120, 1), dance(right, 240, 0)]
  }), { title: 'Swing Out to the Next Trio' })

declareTraits([triosSwingOut], MoveTraits.SPINS, MoveTraits.LEAVES_SPOT)
declareFormation([triosSwingOut], Formations.THREE_FACING_THREE)
