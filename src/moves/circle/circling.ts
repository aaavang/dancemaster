import { DancerLayouts, Directions, Pivots, Turns } from '../../enums'
import { face, orbit, together, walkTo } from '../core/actions'
import { getInnerCirclePosition, positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters, spotOf } from '../core/spots'
import { shortestTurn } from '../core/turn'
import { samePlaceBeside } from '../core/whereabouts'
import type { Action } from '../core/actions'
import type { Dancer, Direction } from '../../types'

export interface CircleLeg {
  quarters: number
  beats: number
  /** Finish on the inner circle, in front of the regular spot */
  isInner?: boolean
  /** Go in a straight line instead of around the circle, to pass inside dancers who are standing still */
  isStraight?: boolean
}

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
  let quartersDone = 0
  // Facing the center, going to your left takes you clockwise around it
  const turnDirection = direction === Directions.LEFT ? Turns.RIGHT : Turns.LEFT
  return legs.map(({ quarters, beats, isInner, isStraight }) => {
    quartersDone += quarters
    const spot = spotAfterQuarters(dancer, direction, quartersDone)
    const pose = positionManager.get(formation, spot)
    const endAt = isInner ? getInnerCirclePosition(formation, spot) : samePlaceBeside(dancer, spot)
    const endFacing = pose.rotation + (isFacingOut ? 180 : 0)
    return isStraight
      ? together([walkTo(endAt, { beats })], [face(endFacing, { beats, aboutTurn: turnDirection })])
      : orbit(Pivots.SET_CENTER, turnDirection, degreesPerPlace * quarters, { beats, endAt, endFacing })
  })
}
