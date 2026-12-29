import { Formations } from '../../enums'
import { wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { coupleAt, drift, placeOf } from '../core/floor'
import { HOLDING_HANDS_DISTANCE, LINE_DISTANCE, NUMBERED_COUPLES, PLACES } from '../core/places'
import { getDanceMaster } from '../core/registry'
import { followTrail, trailThrough } from './procession'
import type { Action } from '../core/actions'
import type { Dancer, Point } from '../../types'

const [LEADING_BEATS, FALL_BACK_BEATS] = [30, 2]
const NUM_BEATS = LEADING_BEATS + FALL_BACK_BEATS
// In full-size pixels: how far out dancers go past the top and the bottom of the lines, and how wide outside them
const PAST_THE_TOP = 90
const PAST_THE_BOTTOM = 100
const OUTSIDE_DISTANCE = 235
const CORNER_RADIUS = 45

/**
 * The first couple turn out and lead down the outside, with each line following. The first `numArches` couples make
 * arches in the last places. The others go under them and up the centre, and all move up into the places that are free.
 */
const castOff = (numArches: number): Promise<void> => {
  const { formation, dancers } = getDanceMaster().state
  const numCouples = Object.keys(dancers).length / 2
  const placeX = (number: number) => PLACES[formation][NUMBERED_COUPLES[number - 1][0]]!.x
  const [top, bottom] = [placeX(1), placeX(numCouples)]

  const dance = (dancer: Dancer, couple: number, side: 1 | -1): [Dancer, Action[]] => {
    const at = (x: number, fromMiddle: number): Point => ({ x, y: side * fromMiddle })
    const upTheLineAndOut = [at(bottom, LINE_DISTANCE), at(top - PAST_THE_TOP, LINE_DISTANCE), at(top - PAST_THE_TOP, OUTSIDE_DISTANCE)]
    const wayUnderArches = (x: number) => [
      ...upTheLineAndOut,
      at(bottom + PAST_THE_BOTTOM, OUTSIDE_DISTANCE),
      at(bottom + PAST_THE_BOTTOM, HOLDING_HANDS_DISTANCE),
      at(x, HOLDING_HANDS_DISTANCE),
    ]
    const from = bottom - placeX(couple)
    // Everyone else has just as far to go
    const following = trailThrough(wayUnderArches(top), CORNER_RADIUS)
    const speed = (following.length - (bottom - placeX(numArches + 1))) / LEADING_BEATS
    if (couple > numArches) {
      const newPlace = placeOf(coupleAt(couple - numArches)[side === 1 ? 'lead' : 'follow'])
      const trail = trailThrough(wayUnderArches(placeX(couple - numArches)), CORNER_RADIUS)
      return [dancer, [
        followTrail(trail, { from, to: trail.length, beats: LEADING_BEATS }),
        drift([newPlace], newPlace.rotation, FALL_BACK_BEATS),
      ]]
    }
    const newX = placeX(numCouples - numArches + couple)
    const trail = trailThrough([...upTheLineAndOut, at(newX, OUTSIDE_DISTANCE), at(newX, LINE_DISTANCE)], CORNER_RADIUS)
    const beats = (trail.length - from) / speed
    return [dancer, [
      followTrail(trail, { from, to: trail.length, beats, endFacing: placeOf(dancer).rotation }),
      wait(NUM_BEATS - beats),
    ]]
  }

  return performParts(
    Array.from({ length: numCouples }, (_, i) => i + 1).flatMap((number) => {
      const { lead, follow } = coupleAt(number)
      return [dance(lead, number, 1), dance(follow, number, -1)]
    }),
    { title: 'Cast Off and Under the Arch' },
  )
}

export const castOffUnderOneArch = (): Promise<void> => castOff(1)
export const castOffUnderTwoArches = (): Promise<void> => castOff(2)

declareFormation([castOffUnderOneArch], Formations.FIVE_COUPLE_LINES)
declareFormation([castOffUnderTwoArches], Formations.SIX_COUPLE_LINES)
