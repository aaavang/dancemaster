import { Turns } from '../../enums'
import { swingAlong } from '../core/actions'
import { placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import { middleOf } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Couple } from './couplesInRing'
import type { Dancer } from '../../types'

const NUM_BEATS = 16
// Between the point they swing around and the couples when they are in line with the middle of the set
const PASSING_DISTANCE = 100

/** Two couples swing once around each other, anticlockwise, in 8 bars, and finish in their places */
export const twoCouplesSwingAround = (a: Couple, b: Couple): [Dancer, Action[]][] => {
  const [middleA, middleB] = [middleOf(a), middleOf(b)]
  const pivot = { x: (middleA.x + middleB.x) / 2, y: (middleA.y + middleB.y) / 2 }
  return ([[a, middleA], [b, middleB]] as const).flatMap(([{ lead, follow }, start]): [Dancer, Action[]][] => {
    const back = { x: start.x - pivot.x, y: start.y - pivot.y }
    const part = (PASSING_DISTANCE * positionManager.scaleFactor) / Math.hypot(back.x, back.y)
    // A quarter of the way around, going anticlockwise
    const across = { x: back.y * part, y: -back.x * part }
    const middleAt = (progress: number) => {
      const angle = 2 * Math.PI * progress
      return {
        x: pivot.x + back.x * Math.cos(angle) + across.x * Math.sin(angle),
        y: pivot.y + back.y * Math.cos(angle) + across.y * Math.sin(angle),
      }
    }
    return [lead, follow].map((dancer): [Dancer, Action[]] => {
      const home = placeOf(dancer)
      return [dancer, [
        swingAlong(middleAt, Turns.RIGHT, { beats: NUM_BEATS, fullTurns: 3, endAt: home, endFacing: home.rotation }),
      ]]
    })
  })
}
