import { Couples, EndFacing, Formations, StepDirections } from '../../enums'
import { headerManager } from '../../header'
import { face, together, travel } from '../core/actions'
import { castFor, performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { TWO_COUPLES_DISTANCE } from '../core/places'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { headingBetween } from '../core/turn'
import { twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Cast } from '../core/cast'
import type { Dancer, Point } from '../../types'

// How far each of a pair is from the line they dance along, in full-size pixels. The pair on the inside hold hands.
const INSIDE = 48
const LEAST_OUTSIDE = 130

/** Two dancers who go sideways past the other two, facing each other */
interface Pair {
  dancers: [Dancer, Dancer]
  goesInsideFirst: boolean
}

interface Lines {
  pairs: [Pair, Pair]
  /** How far pairs start from the middle of the line they dance along, and each dancer from that line */
  alongHome: number
  acrossHome: number
  /** For the first pair. The second pair start at the other end. */
  at: (along: number, across: number) => Point
}

/**
 * Two pairs change ends with a sidestep, one pair between the other two. After two threes, when they change who is on
 * the inside, they sidestep back again.
 */
const sidestepThrough = ({ pairs, alongHome, acrossHome, at }: Lines): Promise<void> => {
  const { formation } = getDanceMaster().state
  const outside = Math.max(LEAST_OUTSIDE, acrossHome)
  return performParts(pairs.flatMap(({ dancers, goesInsideFirst }, i) => {
    const direction = i === 0 ? 1 : -1
    const [there, back] = goesInsideFirst ? [INSIDE, outside] : [outside, INSIDE]
    return dancers.map((dancer, j): [Dancer, Action[]] => {
      const side = j === 0 ? -1 : 1
      const place = (along: number, across: number) => at(along * direction * alongHome, side * across)
      const home = positionManager.get(formation, dancer.role)
      const toMyPartner = headingBetween(place(0, 1), place(0, 0))
      const threes = twoThreesSteps(StepDirections.RIGHT).slice(0, 2)
      return [dancer, [
        together(
          [travel([place(-0.55, there), place(0.55, there), place(1, there)], { beats: 4, keepFacing: true })],
          [face(toMyPartner, { beats: 1 })],
        ),
        ...threes,
        travel([place(1, back)], { beats: 2, keepFacing: true }),
        travel([place(-1, back)], { beats: 4, keepFacing: true }),
        ...threes,
        together([travel([home], { beats: 2, keepFacing: true })], [face(EndFacing.CENTER, { beats: 2 })]),
      ]]
    })
  }))
}

const firstCouple = (): Cast => castFor(Couples.FIRST_TOPS)

/** Couples change ends and come back: the first couple go down the centre, and the second couple come back up it */
export const sidestepDownTheCentre = (): Promise<void> =>
  headerManager.keepTitle('Sidestep Down the Centre', () => {
    const { lead, follow, oppositeLead, oppositeFollow, at } = firstCouple()
    return sidestepThrough({
      pairs: [
        { dancers: [lead, follow], goesInsideFirst: true },
        { dancers: [oppositeFollow, oppositeLead], goesInsideFirst: false },
      ],
      alongHome: TWO_COUPLES_DISTANCE,
      acrossHome: 75,
      at,
    })
  })

/** The first lead and the opposite follow cross the set between the other two, who come back between them */
export const sidestepWithOpposite = (): Promise<void> =>
  headerManager.keepTitle('Sidestep with Opposite', () => {
    const { lead, follow, oppositeLead, oppositeFollow, at } = firstCouple()
    return sidestepThrough({
      pairs: [
        { dancers: [lead, oppositeFollow], goesInsideFirst: true },
        { dancers: [follow, oppositeLead], goesInsideFirst: false },
      ],
      alongHome: 75,
      acrossHome: TWO_COUPLES_DISTANCE,
      at: (along, across) => at(across, along),
    })
  })

declareFormation([sidestepDownTheCentre, sidestepWithOpposite], Formations.TWO_FACING_TWO)
