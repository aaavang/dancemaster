import { Directions, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import { headingBetween, headingForEndFacing, oppositeTurn } from '../core/turn'
import type { EndFacingType, LeftOrRight, Position } from '../../types'

const BULGE = 0.25
// In full-size pixels, for rings where dancers stand close together
const LEAST_PASSING_DISTANCE = 40

interface ChainOptions {
  title: string
  numSteps: number
  beatsPerStep?: number
  /** If going past the first dancer you meet takes another time */
  firstStepBeats?: number
  reverse?: boolean
  /** Which hand to give the first dancer you meet */
  firstHand?: LeftOrRight
  endFacing: EndFacingType
}

/** Leads and follows go opposite ways around the set, giving right and left hands in turn to everyone they meet */
export const chain = ({
  title,
  numSteps,
  beatsPerStep = 2,
  firstStepBeats = beatsPerStep,
  reverse = false,
  firstHand = Turns.RIGHT,
  endFacing,
}: ChainOptions): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const startsRight = danceMaster.isLead(dancer.role) !== reverse
      const direction = startsRight ? Directions.RIGHT : Directions.LEFT
      const spots: Position[] = []
      for (let i = 0; i < numSteps; i++) {
        spots.push(danceMaster.getNextPosition(direction, spots[i - 1] ?? spotOf(dancer)))
      }
      const beatsFor = (step: number) => (step === 0 ? firstStepBeats : beatsPerStep)
      const points = spots.map((spot) => positionManager.get(danceMaster.state.formation, spot))

      // Giving the right hand means going past on the left
      const walks = points.map((point, i) => {
        const from = points[i - 1] ?? positionManager.get(danceMaster.state.formation, spotOf(dancer))
        const distance = Math.hypot(point.x - from.x, point.y - from.y)
        const bulge = Math.max(BULGE, (LEAST_PASSING_DISTANCE * positionManager.scaleFactor) / distance)
        return walkTo(point, { beats: beatsFor(i), veer: i % 2 === 0 ? oppositeTurn(firstHand) : firstHand, bulge })
      })
      // Look at the next person during every step, then settle on the end facing
      const headings = points.slice(0, -1).map((point, i) => headingBetween(point, points[i + 1]))
      const endHeading = headingForEndFacing(endFacing, spots[numSteps - 1])
      if (endHeading !== null) headings.push(endHeading)

      return [together(walks, headings.map((heading, i) => face(heading, { beats: beatsFor(i) })))]
    },
    { title },
  )
