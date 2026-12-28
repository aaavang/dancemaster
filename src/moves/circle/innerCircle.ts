import { Directions } from '../../enums'
import { perform } from '../core/perform'
import { spotAfterQuarters } from '../core/spots'
import { circleAround } from './circling'
import type { Dancer, DanceMasterInstance, Direction, RoleName } from '../../types'
import type { CircleLeg } from './circling'

/** Leads or follows circle inside the others. LEFT is the dancer's own left, so it reverses for those facing out. */
export const innerCircle = (
  danceMaster: DanceMasterInstance,
  direction: Direction,
  whosActive: RoleName,
  title: string,
  legs: CircleLeg[],
): Promise<void> => {
  const reversed = direction === Directions.RIGHT ? Directions.LEFT : Directions.RIGHT
  const directionFor = (dancer: Dancer) => (dancer.turnedAround ? reversed : direction)
  const endsInside = legs.at(-1)?.isInner
  const totalQuarters = legs.reduce((total, { quarters }) => total + quarters, 0)

  return perform(
    danceMaster,
    (dancer) => circleAround(danceMaster, dancer, directionFor(dancer), legs),
    {
      title,
      whosActive,
      onFinish: (dancer) => {
        if (endsInside) {
          // The inner circle has no spots of its own, so use the one behind the dancer
          dancer.currentNamedPosition = spotAfterQuarters(danceMaster, dancer, directionFor(dancer), totalQuarters)
        } else {
          dancer.turnedAround = false
        }
      },
    },
  )
}
