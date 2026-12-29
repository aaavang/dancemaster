import { FigureDance } from './dance'
import {
  Moves,
  firstSidesArchesAndRing,
  firstTopsArchesAndRing,
  leadHalfwayAround,
  secondSidesArchesAndRing,
  secondTopsArchesAndRing,
  sideCouplesCrossOver,
  sideLeadsTriosInAndRings,
  sidesAdvanceAndRetire,
  sidesThroughTops,
  topCouplesCrossOver,
  topLeadsTriosInAndRings,
  topsAdvanceAndRetire,
  topsDanceAroundCoupleOnLeft,
  topsDanceAroundCoupleOnRight,
  topsThroughSides,
  twoThreesToTheRight,
} from '../moves'

/** Couples cross over in turn, and leading half way around puts the ones who crossed once back in their places */
const crossOverAndLeadAround = () =>
  new Moves([
    topCouplesCrossOver,
    sideCouplesCrossOver,
    topCouplesCrossOver,
    twoThreesToTheRight,
    leadHalfwayAround,
    topCouplesCrossOver,
    twoThreesToTheRight,
    sideCouplesCrossOver,
    topCouplesCrossOver,
    sideCouplesCrossOver,
    twoThreesToTheRight,
    leadHalfwayAround,
    sideCouplesCrossOver,
    twoThreesToTheRight,
  ], { bars: 32 })

export const tripToTheCottage = new FigureDance('Trip to the Cottage')
  .withFigure('Cross Over and Lead Around', crossOverAndLeadAround())
  .withBody(
    'Trios and Rings',
    new Moves([
      topLeadsTriosInAndRings,
      topsDanceAroundCoupleOnLeft,
      sideLeadsTriosInAndRings,
      topsDanceAroundCoupleOnRight,
    ], { bars: 48 }),
  )
  .withFigure(
    'Arches and Ring',
    new Moves([
      firstTopsArchesAndRing,
      secondTopsArchesAndRing,
      firstSidesArchesAndRing,
      secondSidesArchesAndRing,
    ], { bars: 96 }),
  )
  .withFigure(
    'Pass Through',
    new Moves([
      topsAdvanceAndRetire,
      topsAdvanceAndRetire,
      topsThroughSides,
      sidesAdvanceAndRetire,
      sidesAdvanceAndRetire,
      sidesThroughTops,
    ], { bars: 32 }),
  )
  .withFigure('Finish', crossOverAndLeadAround())
  .withSteps(({ figures, bodies }) => {
    const body = bodies['Trios and Rings']
    return [
      figures['Cross Over and Lead Around'],
      body,
      figures['Arches and Ring'],
      body,
      figures['Pass Through'],
      body,
      figures['Finish'],
    ]
  })
