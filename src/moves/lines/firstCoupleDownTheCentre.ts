import { Formations, StepDirections } from '../../enums'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { coupleAt, drift, floorPoint, placeOf } from '../core/floor'
import { HOLDING_HANDS_DISTANCE, lineSpacing } from '../core/places'
import { oppositeSide, twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

/** The first couple sidestep down the centre between the lines with two threes, and back again */
export const firstCoupleDownTheCentre = (): Promise<void> => {
  const { lead, follow } = coupleAt(1)
  const top = -2 * lineSpacing(5)
  const dance = (dancer: Dancer, side: 1 | -1): [Dancer, Action[]] => {
    const at = (couplesDown: number, fromMiddle = HOLDING_HANDS_DISTANCE) =>
      floorPoint(top + couplesDown * lineSpacing(5), side * fromMiddle)
    const down = side === 1 ? StepDirections.RIGHT : StepDirections.LEFT
    const home = placeOf(dancer)
    return [dancer, [
      travel([at(0.35, 60), at(0.7), at(1.35), at(2)], { beats: 4, keepFacing: true }),
      ...twoThreesSteps(down),
      travel([at(0.2)], { beats: 4, keepFacing: true }),
      ...twoThreesSteps(oppositeSide(down)).slice(0, 2),
      drift([home], home.rotation, 2),
    ]]
  }
  return performParts([dance(lead, 1), dance(follow, -1)], { title: 'Down the Centre' })
}

declareFormation([firstCoupleDownTheCentre], Formations.FIVE_COUPLE_LINES)
