import { EndFacing, MoveTraits, Pivots, Relationships, Turns } from '../../enums'
import { orbit, rotateAround, swingAlong, turn } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { relatedSpot, spotOf } from '../core/spots'
import { samePlaceBeside } from '../core/whereabouts'
import { leadOnceAround, middleOfCouple, spotAfterLeading } from './leadingAround'

// How much of the way back couples walk before they start to swing
const WALKING_DEGREES = 240

/** Lead around and return, but swing into place for the last four bars */
export const leadAroundAndSwingHome = (): Promise<void> =>
  perform(
    (dancer) => {
      const start = middleOfCouple(dancer)
      const [endAt, partnerEndAt] = [spotOf(dancer), relatedSpot(dancer, Relationships.PARTNER)]
        .map((spot) => samePlaceBeside(dancer, spot))
      // Couples who weren't on their spots drift back to where they were
      const drift = { x: (endAt.x + partnerEndAt.x) / 2 - start.x, y: (endAt.y + partnerEndAt.y) / 2 - start.y }
      const middleAt = (progress: number) => {
        const degrees = WALKING_DEGREES + (360 - WALKING_DEGREES) * progress
        const { x, y } = rotateAround(start, positionManager.setCenter, Turns.RIGHT, degrees)
        return { x: x + drift.x * progress, y: y + drift.y * progress }
      }
      return [
        ...leadOnceAround(dancer),
        turn(Turns.RIGHT, 180, { beats: 2 }),
        orbit(Pivots.SET_CENTER, Turns.RIGHT, WALKING_DEGREES, { beats: 8 }),
        swingAlong(middleAt, Turns.RIGHT, {
          beats: 8,
          fullTurns: 1,
          endAt: samePlaceBeside(dancer, spotAfterLeading(dancer)),
          endFacing: EndFacing.CENTER,
        }),
      ]
    },
    { title: 'Lead Around and Swing Home', endsOn: spotAfterLeading },
  )

declareTraits([leadAroundAndSwingHome], MoveTraits.SPINS)

declareFormation([leadAroundAndSwingHome], ...PARTNERS_SIDE_BY_SIDE)
