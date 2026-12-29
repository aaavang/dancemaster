import { EndFacing, MoveTraits, Pivots, Turns } from '../../enums'
import { orbit, rotateAround, swingAlong, turn } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { leadOnceAround, middleOfCouple } from './leadingAround'

// How much of the way back couples walk before they start to swing
const WALKING_DEGREES = 240

/** Lead around and return, but swing into place for the last four bars */
export const leadAroundAndSwingHome = (): Promise<void> =>
  perform(
    (dancer) => {
      const start = middleOfCouple(dancer)
      const middleAt = (progress: number) => {
        const degrees = WALKING_DEGREES + (360 - WALKING_DEGREES) * progress
        return rotateAround(start, positionManager.setCenter, Turns.RIGHT, degrees)
      }
      return [
        ...leadOnceAround(dancer),
        turn(Turns.RIGHT, 180, { beats: 2 }),
        orbit(Pivots.SET_CENTER, Turns.RIGHT, WALKING_DEGREES, { beats: 8 }),
        swingAlong(middleAt, Turns.RIGHT, {
          beats: 8,
          fullTurns: 1,
          endAt: positionManager.get(getDanceMaster().state.formation, dancer.role),
          endFacing: EndFacing.CENTER,
        }),
      ]
    },
    { title: 'Lead Around and Swing Home' },
  )

declareTraits([leadAroundAndSwingHome], MoveTraits.SPINS)

declareFormation([leadAroundAndSwingHome], ...PARTNERS_SIDE_BY_SIDE)
