import { Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { swingAlong, travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, relatedSpot, spotOf } from '../core/spots'
import { poseOf } from '../core/whereabouts'
import { isHigherCouple, middleOfNeighbours, spotInNeighbours } from './neighbours'
import type { Point } from '../../types'

// Coming together from the lines, swinging and falling back out
const [IN_BEATS, SWING_BEATS, OUT_BEATS] = [1.5, 13, 1.5]
// In full-size pixels, how close partners hold each other
const SWING_RADIUS = 45
// How far couples keep from the middle of the two of them, at least along the lines and at most across them
const [ALONG_DISTANCE, ACROSS_DISTANCE] = [86, 100]

/** In lines, couples swing around the couple next to them, anticlockwise, and may finish in their places */
const swingAroundNeighbours = (halfCircles: 1 | 2, title: string): Promise<void> =>
  perform(
    (dancer) => {
      const { scaleFactor } = positionManager
      const { formation } = getDanceMaster().state
      const spot = positionManager.get(formation, spotOf(dancer))
      const end = positionManager.get(formation, halfCircles === 2 ? spotOf(dancer) : spotInNeighbours(dancer))
      const middle = middleOfNeighbours(dancer)
      const side = isHigherCouple(dancer) ? 1 : -1
      const along = Math.max(ALONG_DISTANCE * scaleFactor, Math.abs(spot.x - middle.x))

      const middleAt = (progress: number): Point => {
        const angle = Math.PI * halfCircles * progress
        return {
          x: middle.x - side * along * Math.cos(angle),
          y: middle.y + side * ACROSS_DISTANCE * scaleFactor * Math.sin(angle),
        }
      }
      const besideMiddle = (progress: number, sideOfPartner: number): Point => {
        const { x, y } = middleAt(progress)
        return { x, y: y + sideOfPartner * SWING_RADIUS * scaleFactor }
      }
      // They may have finished their last figure on the other side of their partner
      const partner = dancerOn(relatedSpot(dancer, Relationships.PARTNER))
      const startSide = Math.sign(poseOf(dancer).y - poseOf(partner).y)
      return [
        travel([besideMiddle(0, startSide)], { beats: IN_BEATS, keepFacing: true }),
        swingAlong(middleAt, Turns.RIGHT, {
          beats: SWING_BEATS,
          fullTurns: halfCircles === 2 ? 3 : 2,
          endAt: besideMiddle(1, Math.sign(end.y - middle.y)),
          endFacing: end.rotation,
        }),
        travel([end], { beats: OUT_BEATS, keepFacing: true }),
      ]
    },
    { title },
  )

export const swingAroundNextCouple = (): Promise<void> => swingAroundNeighbours(2, 'Swing Around the Next Couple')
/** Finish in each other's places, to dance with someone new */
export const swingToNextCouplesPlace = (): Promise<void> => swingAroundNeighbours(1, "Swing to the Next Couple's Place")

const swings = [swingAroundNextCouple, swingToNextCouplesPlace]
declareTraits(swings, MoveTraits.SPINS)
declareFormation(swings, Formations.TWO_COUPLE_LINES, Formations.ALTERNATING_LINES)
