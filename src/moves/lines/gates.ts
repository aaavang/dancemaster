import { Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { together, travel, turn } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { drift, floorPoint, placeOf } from '../core/floor'
import { perform } from '../core/perform'
import { LINE_DISTANCE, lineSpacing } from '../core/places'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { poseOf } from '../core/whereabouts'
import { twoThreesSteps } from '../steps/shared'
import { isHigherCouple } from './neighbours'

const NUM_COUPLES = 4
// How far from the middle partners keep who go between the others, and around them, in full-size pixels
const INSIDE_DISTANCE = 45
const OUTSIDE_DISTANCE = LINE_DISTANCE + 5

/**
 * Every couple changes places with the next one, and comes back. One of the two goes down the centre between the others,
 * where he turns her under his arm.
 */
const gates = (goesInside: 'higher' | 'lower', title: string): Promise<void> =>
  perform(
    (dancer) => {
      const isHigher = isHigherCouple(dancer)
      const isInside = isHigher === (goesInside === 'higher')
      const home = placeOf(dancer)
      const { setCenter, scaleFactor } = positionManager
      const x = (home.x - setCenter.x) / scaleFactor
      const side = Math.sign(home.y - setCenter.y)
      const direction = isHigher ? 1 : -1
      const at = (part: number, fromMiddle: number) =>
        floorPoint(x + direction * part * lineSpacing(NUM_COUPLES), side * fromMiddle)
      const across = isInside ? INSIDE_DISTANCE : OUTSIDE_DISTANCE
      const threes = twoThreesSteps(StepDirections.RIGHT)
      const goesUnder = isInside && !getDanceMaster().isLead(dancer.role)
      return [
        travel(isInside ? [at(0.15, 80), at(0.4, across), at(1, across)] : [at(0.5, across), at(1, across)], {
          beats: 4,
          keepFacing: true,
        }),
        ...(goesUnder
          // Steps go by where she faces when she sets off, so she stays beside him while she turns
          ? [together(threes, [turn(Turns.RIGHT, 360, { beats: 4, fullTurn: true })])]
          : threes),
        travel([at(0.6, across), at(isInside ? 0.05 : 0, across)], { beats: 4, keepFacing: true }),
        ...threes.slice(0, 2),
        drift([home], home.rotation, 2),
      ]
    },
    { title },
  )

/** The first couple of every two go down the centre, and the second go up outside them */
export const gatesDownTheCentre = (): Promise<void> => gates('higher', 'The Gates')
/** The second couple of every two go up the centre, and the first go down outside them */
export const gatesUpTheCentre = (): Promise<void> => gates('lower', 'The Gates')

/** Where each couple is after every part of the telescope, by the couple who started in each place */
const nextOrder = (order: number[], part: number): number[] => {
  const next = [...order]
  // The outer couples stand still every second time
  for (let i = part % 2; i + 1 < order.length; i += 2) [next[i], next[i + 1]] = [order[i + 1], order[i]]
  return next
}

const TELESCOPE_PARTS = 8

/**
 * Couples keep changing places with the next one, going down between the others and up outside them. They stand at
 * either end for one turn, and finish where they started.
 */
export const telescope = (): Promise<void> => {
  const orders = [[0, 1, 2, 3]]
  for (let part = 0; part < TELESCOPE_PARTS; part++) orders.push(nextOrder(orders[part], part))
  return perform(
    (dancer) => {
      const home = placeOf(dancer)
      const { setCenter, scaleFactor } = positionManager
      const side = Math.sign(poseOf(dancer).y - setCenter.y)
      const couple = Math.round((home.x - setCenter.x) / scaleFactor / lineSpacing(NUM_COUPLES) + (NUM_COUPLES - 1) / 2)
      const places = orders.map((order) => order.indexOf(couple))
      const at = (place: number, fromMiddle: number) =>
        floorPoint((place - (NUM_COUPLES - 1) / 2) * lineSpacing(NUM_COUPLES), side * fromMiddle)
      return places.slice(1).map((place, i) => {
        const from = places[i]
        if (place === from) return together(twoThreesSteps(StepDirections.RIGHT))
        const isGoingDown = place > from
        const across = isGoingDown ? INSIDE_DISTANCE : OUTSIDE_DISTANCE
        // Partners only come together and go apart when they set off and stop
        const setsOff = i === 0 || places[i - 1] === from
        const stops = i === TELESCOPE_PARTS - 1 || places[i + 2] === place
        const inBetween = (LINE_DISTANCE + across) / 2
        const onTheWay = (part: number, fromMiddle: number) => at(from + (place - from) * part, fromMiddle)
        return travel([
          onTheWay(0.15, setsOff ? inBetween : across),
          onTheWay(0.4, across),
          onTheWay(0.6, across),
          onTheWay(0.85, stops ? inBetween : across),
          at(place, stops ? LINE_DISTANCE : across),
        ], { beats: 4, keepFacing: true })
      })
    },
    { title: 'Telescope' },
  )
}

declareTraits([gatesDownTheCentre, gatesUpTheCentre], MoveTraits.SPINS)
declareFormation([gatesDownTheCentre, gatesUpTheCentre, telescope], Formations.ALTERNATING_LINES)
