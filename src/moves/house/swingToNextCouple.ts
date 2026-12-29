import { EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { swingAlong } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'
import { forwardOffset } from '../core/turn'
import { middleOfCouple } from './leadingAround'

const PASSING_DISTANCE = 95

/** Two couples swing half way around each other, anticlockwise, and finish facing out to the next couple */
const swingToNextCouple = (beats: number, fullTurns: number): Promise<void> =>
  perform(
    (dancer) => {
      const { setCenter, scaleFactor } = positionManager
      const { formation } = getDanceMaster().state
      const end = positionManager.get(formation, relatedSpot(dancer, Relationships.OPPOSITE))
      const start = middleOfCouple(dancer)
      const back = { x: start.x - setCenter.x, y: start.y - setCenter.y }
      // Towards the middle of the set from a couple's place, anticlockwise is to the right
      const right = forwardOffset(end.rotation - 90, PASSING_DISTANCE * scaleFactor)
      const middleAt = (progress: number) => {
        const angle = Math.PI * progress
        return {
          x: setCenter.x + back.x * Math.cos(angle) + right.x * Math.sin(angle),
          y: setCenter.y + back.y * Math.cos(angle) + right.y * Math.sin(angle),
        }
      }
      return [swingAlong(middleAt, Turns.RIGHT, { beats, fullTurns, endAt: end, endFacing: EndFacing.AWAY_FROM_CENTER })]
    },
    { title: 'Swing Out to the Next Couple' },
  )

export const swingOutToNextCouple = (): Promise<void> => swingToNextCouple(16, 3)
/** In 6 beats, after clapping twice */
export const fastSwingOutToNextCouple = (): Promise<void> => swingToNextCouple(6, 1)

declareTraits([swingOutToNextCouple, fastSwingOutToNextCouple], MoveTraits.SPINS)
declareFormation([swingOutToNextCouple, fastSwingOutToNextCouple], Formations.TWO_FACING_TWO)
