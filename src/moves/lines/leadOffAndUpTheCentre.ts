import { Formations, MoveTraits } from '../../enums'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, drift, floorPoint, placeOf } from '../core/floor'
import { HOLDING_HANDS_DISTANCE, lineSpacing } from '../core/places'
import { trailThrough } from './procession'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const NUM_COUPLES = 6
const [COMING_TOGETHER_BEATS, LEADING_BEATS, FACING_BEATS] = [2, 28, 2]
const LOOKING_UP = 90
const PAST_THE_ENDS = 85
const OUTSIDE_DISTANCE = 230
const CORNER_RADIUS = 115
const POINTS_PER_BEAT = 2

/**
 * Everyone turns to the top of the room beside their partner. The first couple lead off to the right, down to the
 * bottom of the set and up the centre again, and the others follow until everyone is back in their places.
 */
export const leadOffAndUpTheCentre = (): Promise<void> => {
  const bottom = ((NUM_COUPLES - 1) / 2) * lineSpacing(NUM_COUPLES)
  const end = bottom + PAST_THE_ENDS
  const loop = [{ x: -end, y: 0 }, { x: -end, y: -OUTSIDE_DISTANCE }, { x: end, y: -OUTSIDE_DISTANCE }, { x: end, y: 0 }]
  const trail = trailThrough([{ x: bottom, y: 0 }, ...loop, { x: -bottom, y: 0 }], CORNER_RADIUS)
  // The last couple go this far to get back to their place, and so does everyone else
  const onceAround = trail.length - 2 * bottom

  const dance = (dancer: Dancer, couple: number, side: 1 | -1): [Dancer, Action[]] => {
    const start = (NUM_COUPLES - couple) * lineSpacing(NUM_COUPLES)
    const after = (beat: number) => {
      const distance = start + (onceAround * beat) / LEADING_BEATS
      const [behind, here, ahead] = [trail.at(distance - 2), trail.at(distance), trail.at(distance + 2)]
      const length = Math.hypot(ahead.x - behind.x, ahead.y - behind.y)
      // Leads are on the left
      return floorPoint(
        here.x + (side * HOLDING_HANDS_DISTANCE * (ahead.y - behind.y)) / length,
        here.y - (side * HOLDING_HANDS_DISTANCE * (ahead.x - behind.x)) / length,
      )
    }
    const points = Array.from({ length: LEADING_BEATS * POINTS_PER_BEAT }, (_, i) => after((i + 1) / POINTS_PER_BEAT))
    const home = placeOf(dancer)
    return [dancer, [
      drift([after(0)], LOOKING_UP, COMING_TOGETHER_BEATS),
      travel(points, { beats: LEADING_BEATS, sameTimeEach: true }),
      drift([home], home.rotation, FACING_BEATS),
    ]]
  }
  return performParts(
    Array.from({ length: NUM_COUPLES }, (_, i) => i + 1).flatMap((number) => {
      const { lead, follow } = coupleAt(number)
      return [dance(lead, number, 1), dance(follow, number, -1)]
    }),
    { title: 'Lead Off and Up the Centre' },
  )
}

declareTraits([leadOffAndUpTheCentre], MoveTraits.SPINS)
declareFormation([leadOffAndUpTheCentre], Formations.SIX_COUPLE_LINES)
