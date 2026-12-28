import { positionManager } from '../core/positions'
import { shortestTurn } from '../core/turn'
import type { TurnBy } from '../core/turn'
import type { DanceMasterInstance, Dancer, Position } from '../../types'

/**
 * Circling turns a dancer by as much as they travel around the set. Dancers facing out keep facing out;
 * everyone else finishes facing the center.
 */
export const turnWhileCircling = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  nextPositionName: Position,
  beats: number,
): TurnBy => {
  const { formation } = danceMaster.state
  const centerHeading = positionManager.get(formation, dancer.currentNamedPosition).rotation
  const nextCenterHeading = positionManager.get(formation, nextPositionName).rotation

  const travel = shortestTurn(centerHeading, nextCenterHeading)
  const straighten = shortestTurn(dancer.arrowAngle, centerHeading)
  const isFacingOut = straighten.degrees > 91
  const correction = isFacingOut ? shortestTurn(dancer.arrowAngle, centerHeading + 180) : straighten

  if (correction.turn === travel.turn) {
    return { turn: travel.turn, degrees: travel.degrees + correction.degrees, beats }
  }
  return travel.degrees >= correction.degrees
    ? { turn: travel.turn, degrees: travel.degrees - correction.degrees, beats }
    : { turn: correction.turn, degrees: correction.degrees - travel.degrees, beats }
}
