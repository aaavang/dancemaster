import { EndFacing, Formations, MoveTraits, Turns } from '../../enums'
import { rotateAround, swingAlong } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { placeOf } from '../core/floor'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { middleOfCouple } from '../house/leadingAround'

const NUM_BEATS = 16

/** Every couple swings once around the whole ring, anticlockwise */
export const swingAroundTheRing = (): Promise<void> =>
  perform(
    (dancer) => {
      const start = middleOfCouple(dancer)
      return [
        swingAlong(
          (progress) => rotateAround(start, positionManager.setCenter, Turns.LEFT, 360 * progress),
          Turns.RIGHT,
          { beats: NUM_BEATS, fullTurns: 4, endAt: placeOf(dancer), endFacing: EndFacing.CENTER },
        ),
      ]
    },
    { title: 'Swing Around' },
  )

declareTraits([swingAroundTheRing], MoveTraits.SPINS)
declareFormation(
  [swingAroundTheRing],
  Formations.THREE_COUPLE_RING, Formations.SIX_COUPLE_RING, Formations.EIGHT_COUPLE_RING,
)
