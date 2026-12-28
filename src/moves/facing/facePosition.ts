import { Turns } from '../../enums'
import { headingToward, turnDancer } from '../core/turn'
import type { DanceMasterInstance, Dancer, Position } from '../../types'

export const facePosition = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  targetPositionName: Position,
  numBeats = 2,
): Promise<unknown> | undefined => {
  if (dancer.currentNamedPosition === targetPositionName) {
    return
  }

  return turnDancer(dancer, {
    to: headingToward(danceMaster.state, dancer, targetPositionName),
    turn: Turns.SHORTEST,
    beats: numBeats,
  })
}
