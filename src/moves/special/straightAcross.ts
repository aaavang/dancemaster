import { walkTo } from '../core/actions'
import { performParts } from '../core/cast'
import { poseOf } from '../core/whereabouts'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { turnWith } from '../partner/turnWith'
import type { Action, FaceTarget } from '../core/actions'
import type { Dancer, LeftOrRight, Point, Position } from '../../types'

/** How far in front of the follow a lead stops to turn her, in full-size pixels */
const IN_FRONT_DISTANCE = 90

export const placeOf = (spot: Position) => positionManager.get(getDanceMaster().state.formation, spot)

/** Each lead goes straight to the follow across from him */
export const goStraightAcross = (couples: [lead: Dancer, follow: Dancer][], beats = 4): Promise<void> =>
  performParts(couples.map(([lead, follow]) => {
    const [from, to] = [poseOf(lead), poseOf(follow)]
    const part = 1 - (IN_FRONT_DISTANCE * positionManager.scaleFactor) / Math.hypot(to.x - from.x, to.y - from.y)
    const inFront = { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }
    return [lead, [walkTo(inFront, { beats, bulge: 0 })]]
  }))

interface Ending {
  at: Point
  /** Without it, they finish looking at each other */
  facing?: FaceTarget
  /** Look at each other for this many degrees around, and that way for the rest of it */
  lookOnwardsAfter?: number
}

/** A lead and a follow turn each other from wherever they are */
export const turnEachOther = (
  [lead, follow]: [Dancer, Dancer],
  hand: LeftOrRight,
  { beats, degrees, leadEnds, followEnds }: { beats: number; degrees: number; leadEnds: Ending; followEnds: Ending },
): [Dancer, Action[]][] => {
  const turnFor = (dancer: Dancer, other: Dancer, ending: Ending, otherEnding: Ending): [Dancer, Action[]] => [
    dancer,
    [turnWith(dancer, other, hand, {
      beats,
      degrees,
      endAt: ending.at,
      otherEndAt: otherEnding.at,
      endFacing: ending.facing,
      lookOnwardsAfter: ending.lookOnwardsAfter,
    })],
  ]
  return [turnFor(lead, follow, leadEnds, followEnds), turnFor(follow, lead, followEnds, leadEnds)]
}
