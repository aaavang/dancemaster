import { FigureDance } from './dance'
import {
  Moves,
  setAllRound,
  sides,
  sidesDanceAround,
  sidesRightAndLeftChain,
  sidesRightHandToOpposite,
  skipAcrossTogether,
  swingIntoLine,
  topsDanceAround,
  topsDanceAroundCoupleOnLeft,
  topsRightAndLeftChain,
  topsRightHandToOpposite,
} from '../moves'
import { advanceAndRetireFigure, finishFigure, leadAroundFigure } from './shared'

export const eightHandJig = new FigureDance('Eight-Hand Jig')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody('Sides', new Moves([sides], { bars: 8 }))
  .withBody('Skip Across', new Moves([skipAcrossTogether], { bars: 16 }))
  .withBody('Swing into Line', new Moves([swingIntoLine], { bars: 16 }))
  .withBody('Set All Round', new Moves([setAllRound, topsDanceAroundCoupleOnLeft], { bars: 16 }))
  .withFigure('Advance and Retire', advanceAndRetireFigure())
  .withFigure(
    'Right and Left Chain and Right Hand to Opposite',
    new Moves([
      topsRightAndLeftChain,
      topsRightHandToOpposite,
      topsDanceAround,
      sidesRightAndLeftChain,
      sidesRightHandToOpposite,
      sidesDanceAround,
    ], { bars: 64 }),
  )
  .withFigure('Finish', finishFigure())
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Lead Around'],
      ...body,
      figures['Advance and Retire'],
      ...body,
      figures['Right and Left Chain and Right Hand to Opposite'],
      ...body,
      figures['Finish'],
    ]
  })
