import { Turns } from '../../enums'
import { swingAlong, travel } from '../core/actions'
import { placeOf } from '../core/floor'
import { HOLDING_HANDS_DISTANCE } from '../core/places'
import { positionManager } from '../core/positions'
import { headingBetween } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, Point } from '../../types'

const [IN_BEATS, SWING_BEATS, OUT_BEATS] = [2, 12, 2]
const NUM_TURNS = 4

/** Two dancers meet half way between their places, swing for 8 bars altogether, and go back */
export const swingInPlace = (a: Dancer, b: Dancer): [Dancer, Action[]][] => {
  const [homeA, homeB] = [placeOf(a), placeOf(b)]
  const middle: Point = { x: (homeA.x + homeB.x) / 2, y: (homeA.y + homeB.y) / 2 }
  return ([[a, homeA], [b, homeB]] as const).map(([dancer, home]) => {
    const distance = Math.hypot(home.x - middle.x, home.y - middle.y)
    const part = (HOLDING_HANDS_DISTANCE * positionManager.scaleFactor) / distance
    const meeting: Point = { x: middle.x + (home.x - middle.x) * part, y: middle.y + (home.y - middle.y) * part }
    return [dancer, [
      travel([meeting], { beats: IN_BEATS, endFacing: headingBetween(home, middle) }),
      swingAlong(() => middle, Turns.RIGHT, {
        beats: SWING_BEATS,
        fullTurns: NUM_TURNS,
        endAt: meeting,
        endFacing: home.rotation,
      }),
      travel([home], { beats: OUT_BEATS, keepFacing: true }),
    ]]
  })
}
