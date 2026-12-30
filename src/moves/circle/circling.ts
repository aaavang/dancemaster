import { DancerLayouts, Directions, Pivots, Turns } from '../../enums'
import { face, orbit, together, walkTo } from '../core/actions'
import { placeOf } from '../core/floor'
import { getInnerCirclePosition, positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { SPOT_TOLERANCE, spotAfterQuarters, spotOf } from '../core/spots'
import { forwardOffset, shortestTurn } from '../core/turn'
import { distanceBetween, poseOf } from '../core/whereabouts'
import type { Action } from '../core/actions'
import type { Dancer, Direction, Point, Pose } from '../../types'

export interface CircleLeg {
  quarters: number
  beats: number
  /** Finish on the inner circle, in front of the regular spot */
  isInner?: boolean
  /** Go in a straight line instead of around the circle, to pass inside dancers who are standing still */
  isStraight?: boolean
}

/** How far ahead of their spot someone is, and to the right, as seen by a dancer there who faces the centre */
interface Offset {
  ahead: number
  right: number
}

const offsetFromSpot = (dancer: Dancer): Offset => {
  const spot = placeOf(dancer)
  const { x, y } = poseOf(dancer)
  const along = ({ x: dx, y: dy }: Point) => (x - spot.x) * dx + (y - spot.y) * dy
  return { ahead: along(forwardOffset(spot.rotation, 1)), right: along(forwardOffset(spot.rotation + 90, 1)) }
}

const besideSpot = (spot: Pose, { ahead, right }: Offset): Point => {
  const [forward, sideways] = [forwardOffset(spot.rotation, ahead), forwardOffset(spot.rotation + 90, right)]
  return { x: spot.x + forward.x + sideways.x, y: spot.y + forward.y + sideways.y }
}

/** Such as after advancing: then the circle is as small or as wide as it is now, instead of out at the spots */
const hasEveryoneLeft = (): boolean =>
  Object.values(getDanceMaster().state.dancers).every(
    (dancer) => distanceBetween(poseOf(dancer), placeOf(dancer)) > SPOT_TOLERANCE,
  )

/**
 * Circle around the set, one leg after another. Dancers facing out keep facing out; everyone else finishes
 * facing the center.
 */
export const circleAround = (dancer: Dancer, direction: Direction, legs: CircleLeg[]): Action[] => {
  const { formation } = getDanceMaster().state
  const centerHeading = positionManager.get(formation, spotOf(dancer)).rotation
  const isFacingOut = shortestTurn(dancer.arrowAngle, centerHeading).degrees > 91

  // A quarter of a square, and less with more couples
  const degreesPerPlace = 720 / DancerLayouts[formation].length
  const offset = hasEveryoneLeft() ? offsetFromSpot(dancer) : undefined
  let quartersDone = 0
  // Facing the center, going to your left takes you clockwise around it
  const turnDirection = direction === Directions.LEFT ? Turns.RIGHT : Turns.LEFT
  return legs.map(({ quarters, beats, isInner, isStraight }) => {
    quartersDone += quarters
    const spot = spotAfterQuarters(dancer, direction, quartersDone)
    const pose = positionManager.get(formation, spot)
    const endAt = isInner ? getInnerCirclePosition(formation, spot) : offset ? besideSpot(pose, offset) : pose
    const endFacing = pose.rotation + (isFacingOut ? 180 : 0)
    return isStraight
      ? together([walkTo(endAt, { beats })], [face(endFacing, { beats, aboutTurn: turnDirection })])
      : orbit(Pivots.SET_CENTER, turnDirection, degreesPerPlace * quarters, { beats, endAt, endFacing })
  })
}
