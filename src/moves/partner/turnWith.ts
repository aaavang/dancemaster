import { swingAlong } from '../core/actions'
import { poseOf } from '../core/perform'
import { headingBetween, normalizeHeading } from '../core/turn'
import { Turns } from '../../enums'
import type { Action, FaceTarget } from '../core/actions'
import type { Dancer, LeftOrRight, Point } from '../../types'

const middleOf = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

interface TurnWithOptions {
  beats: number
  /** About how far around each other to go. The exact amount depends on where you start and finish. */
  degrees: number
  endAt: Point
  otherEndAt: Point
  endFacing?: FaceTarget
}

/** Take hands with someone, wherever the two of you are, and turn each other while moving to other places together */
export const turnWith = (
  dancer: Dancer,
  other: Dancer,
  hand: LeftOrRight,
  { beats, degrees, endAt, otherEndAt, endFacing }: TurnWithOptions,
): Action => {
  const [from, otherFrom] = [poseOf(dancer), poseOf(other)]
  const [start, end] = [middleOf(from, otherFrom), middleOf(endAt, otherEndAt)]
  const [startHeading, endHeading] = [headingBetween(start, from), headingBetween(end, endAt)]
  const leastDegrees = normalizeHeading(hand === Turns.RIGHT ? endHeading - startHeading : startHeading - endHeading)
  return swingAlong(
    (progress) => ({ x: start.x + (end.x - start.x) * progress, y: start.y + (end.y - start.y) * progress }),
    hand,
    { beats, fullTurns: Math.max(0, Math.round((degrees - leastDegrees) / 360)), endAt, endFacing, byHand: true },
  )
}
