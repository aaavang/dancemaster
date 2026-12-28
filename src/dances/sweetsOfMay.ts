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
  ringingTheBells,
  leadAroundAndReturn,
  aroundTheHouse,
  seeSaw,
  archesTopsLeft,
  archesTopsRight,
} from '../moves'

const topsCrossWhileSidesMarkTime = simultaneously('Tops Cross Over', topCouplesCrossOver, sidesTwoThreesToTheRight)
const sidesCrossWhileTopsMarkTime = simultaneously('Sides Cross Over', sideCouplesCrossOver, topsTwoThreesToTheRight)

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
  .withBody('Ringing the Bells', new Moves([ringingTheBells], { bars: 16 }))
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
