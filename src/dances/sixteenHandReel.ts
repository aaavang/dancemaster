import { FigureDance } from './dance'
import {
  Moves,
  danceAroundCoupleOnLeft,
  handsRoundWithCoupleOnLeft,
  handsRoundWithCoupleOnRight,
  leadHalfwayAround,
  linkArmsWithNextCouple,
  nextSidesAdvanceAndRetire,
  nextSidesArchArms,
  nextSidesDanceAround,
  nextSidesRightHandToOpposite,
  nextTopsAdvanceAndRetire,
  nextTopsArchArms,
  nextTopsDanceAround,
  nextTopsRightHandToOpposite,
  sidesAdvanceAndRetire,
  sidesArchArms,
  sidesDanceAround,
  sidesRightHandToOpposite,
  slowHalfChain,
  swingAroundTheRing,
  switchWithPartner,
  topsAdvanceAndRetire,
  topsArchArms,
  topsDanceAround,
  topsRightHandToOpposite,
  twoThreesToTheRight,
} from '../moves'
import { finishFigure, leadAroundFigure } from './shared'

const sides = [switchWithPartner, twoThreesToTheRight, switchWithPartner, twoThreesToTheRight]

export const sixteenHandReel = new FigureDance('Sixteen-Hand Reel')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody(
    'Sides and Hands Round',
    new Moves([...sides, handsRoundWithCoupleOnRight, ...sides, handsRoundWithCoupleOnLeft], { bars: 32 }),
  )
  .withBody('Half Chain', new Moves([slowHalfChain, leadHalfwayAround], { bars: 16 }))
  .withBody('Link Arms', new Moves([linkArmsWithNextCouple, danceAroundCoupleOnLeft], { bars: 16 }))
  .withFigure(
    'Advance and Retire',
    new Moves([
      topsAdvanceAndRetire,
      topsAdvanceAndRetire,
      topsDanceAround,
      sidesAdvanceAndRetire,
      sidesAdvanceAndRetire,
      sidesDanceAround,
      nextTopsAdvanceAndRetire,
      nextTopsAdvanceAndRetire,
      nextTopsDanceAround,
      nextSidesAdvanceAndRetire,
      nextSidesAdvanceAndRetire,
      nextSidesDanceAround,
    ], { bars: 64 }),
  )
  .withFigure(
    'Right Hand to Opposite Lady',
    new Moves([
      topsRightHandToOpposite,
      topsDanceAround,
      sidesRightHandToOpposite,
      sidesDanceAround,
      nextTopsRightHandToOpposite,
      nextTopsDanceAround,
      nextSidesRightHandToOpposite,
      nextSidesDanceAround,
    ], { bars: 96 }),
  )
  .withFigure('Arch Arms', new Moves([topsArchArms, sidesArchArms, nextTopsArchArms, nextSidesArchArms], { bars: 64 }))
  .withFigure('Finish', finishFigure(swingAroundTheRing))
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Lead Around'],
      ...body,
      figures['Advance and Retire'],
      ...body,
      figures['Right Hand to Opposite Lady'],
      ...body,
      figures['Arch Arms'],
      ...body,
      figures['Finish'],
    ]
  })
