import { Turns } from '../../enums'
import { getDanceMaster } from '../core/registry'
import { headingToward, turnDancer } from '../core/turn'
import type { Dancer, Position } from '../../types'

export const facePosition = (
  dancer: Dancer,
  targetPositionName: Position,
  numBeats = 2,
): Promise<unknown> | undefined => {
  if (dancer.currentNamedPosition === targetPositionName) {
    return
  }

  return turnDancer(dancer, {
    to: headingToward(getDanceMaster().state, dancer, targetPositionName),
    turn: Turns.SHORTEST,
    beats: numBeats,
  })
}
