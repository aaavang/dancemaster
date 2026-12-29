import {
  Moves,
  advanceAndRetire,
  aroundTheHouseEndFacingCenter,
  leadAroundAndReturn,
  quarterCircleLeft,
  quarterCircleRight,
  sidesAdvanceAndRetire,
  sidesDanceAround,
  sidesLadiesChain,
  topsAdvanceAndRetire,
  topsDanceAround,
  topsLadiesChain,
  twoThreesToTheLeft,
  twoThreesToTheRight,
} from '../moves'
import type { MoveFunction } from '../types'

/**
 * Figures that the eight-hand dances in the book have in common. They say "as in the Eight-Hand Reel", or the
 * Four-Hand Reel.
 */

export const leadAroundFigure = () => new Moves([leadAroundAndReturn], { bars: 16 })

/** The tops advance and retire twice and dance around each other, and then the sides */
export const advanceAndRetireFigure = () =>
  new Moves([
    topsAdvanceAndRetire,
    topsAdvanceAndRetire,
    topsDanceAround,
    sidesAdvanceAndRetire,
    sidesAdvanceAndRetire,
    sidesDanceAround,
  ], { bars: 32 })

/** The ladies' chain for the tops, who then dance around each other, and then for the sides */
export const ladiesChainFigure = () =>
  new Moves([topsLadiesChain, topsDanceAround, sidesLadiesChain, sidesDanceAround], { bars: 32 })

const circleRightAndLeft = [quarterCircleRight, twoThreesToTheRight, quarterCircleLeft, twoThreesToTheLeft]
const circleLeftAndRight = [quarterCircleLeft, twoThreesToTheLeft, quarterCircleRight, twoThreesToTheRight]

/** Everyone in a ring: in and out twice, around one way and back, the same again the other way, and swing */
export const finishFigure = (swing: MoveFunction = aroundTheHouseEndFacingCenter) =>
  new Moves([
    advanceAndRetire,
    advanceAndRetire,
    ...circleRightAndLeft,
    advanceAndRetire,
    advanceAndRetire,
    ...circleLeftAndRight,
    swing,
  ], { bars: 40 })
