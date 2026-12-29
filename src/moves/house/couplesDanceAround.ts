import { Couples, EndFacing, MoveTraits, Turns } from '../../enums'
import { swingAlong } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import { titleFor } from '../core/title'
import { forwardOffset } from '../core/turn'
import { middleOfCouple } from './leadingAround'
import { makeRoom } from './makeRoom'
import type { Group } from '../core/title'

const NUM_BEATS = 16
// How close to the middle couples pass the ones who are standing still
const PASSING_DISTANCE = 100

/** Two couples swing once around each other, anticlockwise, inside the other couples */
const couplesDanceAround = (couples: Group): Promise<void> =>
  perform(
    (dancer) => {
      if (!isActive(dancer, couples)) return makeRoom(NUM_BEATS)
      const { setCenter, scaleFactor } = positionManager
      const home = positionManager.get(getDanceMaster().state.formation, spotOf(dancer))
      const start = middleOfCouple(dancer)
      const back = { x: start.x - setCenter.x, y: start.y - setCenter.y }
      // Facing the center, anticlockwise is to your right
      const right = forwardOffset(home.rotation + 90, PASSING_DISTANCE * scaleFactor)
      const middleAt = (progress: number) => {
        const angle = 2 * Math.PI * progress
        return {
          x: setCenter.x + back.x * Math.cos(angle) + right.x * Math.sin(angle),
          y: setCenter.y + back.y * Math.cos(angle) + right.y * Math.sin(angle),
        }
      }
      return [
        swingAlong(middleAt, Turns.RIGHT, { beats: NUM_BEATS, fullTurns: 3, endAt: home, endFacing: EndFacing.CENTER }),
      ]
    },
    { title: titleFor(couples, 'Dance Around') },
  )

export const topsDanceAround = (): Promise<void> => couplesDanceAround(Couples.TOPS)
export const sidesDanceAround = (): Promise<void> => couplesDanceAround(Couples.SIDES)

declareTraits([topsDanceAround, sidesDanceAround], MoveTraits.SPINS)
