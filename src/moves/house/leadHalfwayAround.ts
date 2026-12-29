import { Directions, Pivots, Turns } from '../../enums'
import { orbit, rotateAround } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters } from '../core/spots'
import { JOINING_DEGREES, joinPartner, middleOfCouple } from './leadingAround'

const TURNING_IN_DEGREES = 30

/** Couples walk half way around the set side by side, into the opposite couple's places */
export const leadHalfwayAround = (): Promise<void> =>
  perform(
    (dancer) => {
      const { setCenter } = positionManager
      const end = positionManager.get(getDanceMaster().state.formation, spotAfterQuarters(dancer, Directions.RIGHT, 2))
      const degreesBeforeTurning = 180 - TURNING_IN_DEGREES
      return [
        joinPartner(dancer),
        orbit(Pivots.SET_CENTER, Turns.LEFT, degreesBeforeTurning - JOINING_DEGREES, { beats: 4 }),
        // Turn in and space out again while going the rest of the way
        orbit(
          rotateAround(middleOfCouple(dancer), setCenter, Turns.LEFT, degreesBeforeTurning),
          Turns.LEFT,
          90 + TURNING_IN_DEGREES,
          {
            beats: 2,
            carried: { pivot: Pivots.SET_CENTER, turn: Turns.LEFT, degrees: TURNING_IN_DEGREES },
            endAt: end,
            endFacing: end.rotation,
          },
        ),
      ]
    },
    { title: 'Lead Halfway Around' },
  )
