import { Turns } from '../../enums'
import { swingAlong } from '../core/actions'
import { placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import { forwardOffset, headingBetween } from '../core/turn'
import { middleOf } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Couple } from './couplesInRing'
import type { Dancer } from '../../types'

const NUM_BEATS = 16
// Between the point they swing around and the couples when they are in line with the middle of the set
const PASSING_DISTANCE = 100

interface SwingAroundOptions {
  passingDistance?: number
  /** How far towards the middle of the set to move while going around */
  inwards?: number
}

/** Two couples swing once around each other, anticlockwise, in 8 bars, and finish in their places */
export const twoCouplesSwingAround = (
  a: Couple,
  b: Couple,
  { passingDistance = PASSING_DISTANCE, inwards = 0 }: SwingAroundOptions = {},
): [Dancer, Action[]][] => {
  const { setCenter, scaleFactor } = positionManager
  const [middleA, middleB] = [middleOf(a), middleOf(b)]
  const pivot = { x: (middleA.x + middleB.x) / 2, y: (middleA.y + middleB.y) / 2 }
  const toCenter = forwardOffset(headingBetween(pivot, setCenter), inwards * scaleFactor)
  return ([[a, middleA], [b, middleB]] as const).flatMap(([{ lead, follow }, start]): [Dancer, Action[]][] => {
    const back = { x: start.x - pivot.x, y: start.y - pivot.y }
    const part = (passingDistance * scaleFactor) / Math.hypot(back.x, back.y)
    // A quarter of the way around, going anticlockwise
    const across = { x: back.y * part, y: -back.x * part }
    const middleAt = (progress: number) => {
      const angle = 2 * Math.PI * progress
      const partIn = Math.sin(Math.PI * progress)
      return {
        x: pivot.x + toCenter.x * partIn + back.x * Math.cos(angle) + across.x * Math.sin(angle),
        y: pivot.y + toCenter.y * partIn + back.y * Math.cos(angle) + across.y * Math.sin(angle),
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
