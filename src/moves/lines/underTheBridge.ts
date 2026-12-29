import { Formations, MoveTraits, Turns } from '../../enums'
import { turn } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, placeOf } from '../core/floor'
import { LINE_DISTANCE, lineSpacing } from '../core/places'
import { followTrail, trailThrough } from './procession'
import type { Point } from '../../types'

const NUM_BEATS = 32
const PAST_THE_END = 95
const OUTSIDE_DISTANCE = 230
const CORNER_RADIUS = 45

/**
 * Everyone makes a bridge with their partner, except the couple at the bottom. They go up to the top, she under the
 * bridge and he around the outside, and back down with him under the bridge.
 */
export const underTheBridge = (): Promise<void> => {
  const { lead, follow } = coupleAt(5)
  const bottom = 2 * lineSpacing(5)
  const top = -bottom - PAST_THE_END
  const at = (x: number, y: number): Point => ({ x, y })
  const leadsWay = trailThrough([
    at(bottom, LINE_DISTANCE), at(bottom, OUTSIDE_DISTANCE), at(top, OUTSIDE_DISTANCE), at(top, 0),
    at(bottom, 0), at(bottom, LINE_DISTANCE),
  ], CORNER_RADIUS)
  const followsWay = trailThrough([
    at(bottom, -LINE_DISTANCE), at(bottom, 0), at(top, 0), at(top, -OUTSIDE_DISTANCE),
    at(bottom, -OUTSIDE_DISTANCE), at(bottom, -LINE_DISTANCE),
  ], CORNER_RADIUS)
  return performParts([
    // He starts and finishes facing the wrong way
    [lead, [
      turn(Turns.LEFT, 180, { beats: 2 }),
      followTrail(leadsWay, { from: 0, to: leadsWay.length, beats: NUM_BEATS - 4 }),
      turn(Turns.LEFT, 180, { beats: 2 }),
    ]],
    [follow, [
      followTrail(followsWay, { from: 0, to: followsWay.length, beats: NUM_BEATS, endFacing: placeOf(follow).rotation }),
    ]],
  ], { title: 'Under the Bridge' })
}

declareTraits([underTheBridge], MoveTraits.SPINS)
declareFormation([underTheBridge], Formations.FIVE_COUPLE_LINES)
