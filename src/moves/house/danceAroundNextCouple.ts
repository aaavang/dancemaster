import { Directions, EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { rotateAround, swingAlong } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, relatedSpot, spotOf } from '../core/spots'
import { poseOf } from '../core/whereabouts'
import { middleOfCouple } from './leadingAround'
import type { Dancer, Direction, Point } from '../../types'

// How far from each other two couples pass, and how far they move away from the middle of the set to keep clear of the
// other two. Measured in full-size pixels.
const PASSING_DISTANCE = 85
const AWAY_FROM_MIDDLE = 32
/** How much of the way couples take to get into it, if they start somewhere other than their places */
const JOINING_PART = 0.09

const isInTopPlace = (dancer: Dancer) => spotOf(dancer).includes('-top-')

/** Each couple swings once around the couple next to them, anticlockwise */
const danceAroundNextCouple = (topsGoWith: Direction): Promise<void> =>
  perform(
    (dancer) => {
      const { setCenter, scaleFactor } = positionManager
      const { formation } = getDanceMaster().state
      const direction = isInTopPlace(dancer) === (topsGoWith === Directions.LEFT) ? Directions.LEFT : Directions.RIGHT

      const start = middleOfCouple(dancer)
      const [pose, partnerPose] = [poseOf(dancer), poseOf(dancerOn(relatedSpot(dancer, Relationships.PARTNER)))]
      const offset = { x: (pose.x + partnerPose.x) / 2 - start.x, y: (pose.y + partnerPose.y) / 2 - start.y }
      // The next couple is a quarter of the way around the set
      const other = rotateAround(start, setCenter, direction === Directions.LEFT ? Turns.RIGHT : Turns.LEFT, 90)
      const middle = { x: (start.x + other.x) / 2, y: (start.y + other.y) / 2 }
      const back = { x: start.x - middle.x, y: start.y - middle.y }
      const side = rotateAround(back, { x: 0, y: 0 }, Turns.LEFT, 90)
      const sideLength = Math.hypot(side.x, side.y)
      const away = { x: middle.x - setCenter.x, y: middle.y - setCenter.y }
      const awayLength = Math.hypot(away.x, away.y)

      const middleAt = (progress: number): Point => {
        const angle = 2 * Math.PI * progress
        const sideways = (PASSING_DISTANCE * scaleFactor * Math.sin(angle)) / sideLength
        const outwards = (AWAY_FROM_MIDDLE * scaleFactor * Math.sin(angle) ** 2) / awayLength
        const offsetLeft = Math.max(0, 1 - progress / JOINING_PART)
        return {
          x: offset.x * offsetLeft + middle.x + back.x * Math.cos(angle) + side.x * sideways + away.x * outwards,
          y: offset.y * offsetLeft + middle.y + back.y * Math.cos(angle) + side.y * sideways + away.y * outwards,
        }
      }
      return [
        swingAlong(middleAt, Turns.RIGHT, {
          beats: 16,
          fullTurns: 3,
          endAt: positionManager.get(formation, spotOf(dancer)),
          endFacing: EndFacing.CENTER,
        }),
      ]
    },
    { title: 'Dance Around the Next Couple' },
  )

/** First tops with first sides, and second tops with second sides */
export const topsDanceAroundCoupleOnLeft = (): Promise<void> => danceAroundNextCouple(Directions.LEFT)
/** First tops with second sides, and second tops with first sides */
export const topsDanceAroundCoupleOnRight = (): Promise<void> => danceAroundNextCouple(Directions.RIGHT)

declareTraits([topsDanceAroundCoupleOnLeft, topsDanceAroundCoupleOnRight], MoveTraits.SPINS)

declareFormation([topsDanceAroundCoupleOnLeft, topsDanceAroundCoupleOnRight], Formations.EIGHT_HAND_SQUARE)
