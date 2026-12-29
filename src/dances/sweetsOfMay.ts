import { FigureDance } from './dance'
import {
  Moves,
  simultaneously,
  quarterCircleLeft,
  twoThreesToTheLeft,
  quarterCircleRight,
  twoThreesToTheRight,
  topCouplesCrossOver,
  sideCouplesCrossOver,
  topsTwoThreesToTheRight,
  sidesTwoThreesToTheRight,
  topsAndSidesAdvanceAndRetire,
  clapTwice,
  defineMove,
  ringTheBell,
  switchWithPartner,
  leadAroundAndReturn,
  aroundTheHouse,
  seeSaw,
  archesTopsLeft,
  archesTopsRight,
} from '../moves'

const topsCrossWhileSidesMarkTime = simultaneously('Tops Cross Over', topCouplesCrossOver, sidesTwoThreesToTheRight)
const sidesCrossWhileTopsMarkTime = simultaneously('Sides Cross Over', sideCouplesCrossOver, topsTwoThreesToTheRight)

// Ring and clap, twice, then sidestep past your partner. Danced again to get back.
const ringForTwoBeats = defineMove('ringTheBell', () => ringTheBell(2))
const ringAndChangePlaces = [
  ringForTwoBeats,
  clapTwice,
  ringForTwoBeats,
  clapTwice,
  switchWithPartner,
  twoThreesToTheRight,
]

export const sweetsOfMay = new FigureDance('The Sweets of May')
  .withFigure(
    'Rings',
    new Moves([
      quarterCircleLeft,
      twoThreesToTheLeft,
      quarterCircleRight,
      twoThreesToTheRight,
      quarterCircleRight,
      twoThreesToTheRight,
      quarterCircleLeft,
      twoThreesToTheLeft,
    ], { bars: 16 }),
  )
  .withBody(
    'Cross Over and Back',
    new Moves([
      topsCrossWhileSidesMarkTime,
      sidesCrossWhileTopsMarkTime,
      topsCrossWhileSidesMarkTime,
      sidesCrossWhileTopsMarkTime,
    ], { bars: 8 }),
  )
  .withBody('Advance and Retire', new Moves([topsAndSidesAdvanceAndRetire], { bars: 8 }))
  .withBody('Ringing the Bells', new Moves([...ringAndChangePlaces, ...ringAndChangePlaces], { bars: 16 }))
  .withFigure('Lead Around', new Moves([leadAroundAndReturn], { bars: 16 }))
  .withFigure('See Saw', new Moves([aroundTheHouse, seeSaw], { bars: 16 }))
  .withFigure('Sides Under Arms', new Moves([archesTopsRight, archesTopsLeft], { bars: 16 }))
  .withSteps(({ figures, bodies }) => {
    const body = [bodies['Cross Over and Back'], bodies['Advance and Retire'], bodies['Ringing the Bells']]
    return [
      figures['Rings'],
      ...body,
      figures['Lead Around'],
      ...body,
      figures['See Saw'],
      ...body,
      figures['Sides Under Arms'],
      ...body,
      figures['Rings'],
    ]
  })
