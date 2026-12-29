import { FigureDance } from './dance'
import { Moves, backToBack, extendedSidesInReelTime, returnChain, skipAcross, topsDanceAroundCoupleOnLeft } from '../moves'
import { advanceAndRetireFigure, finishFigure, ladiesChainFigure, leadAroundFigure } from './shared'

export const eightHandReel = new FigureDance('Eight-Hand Reel')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody('Extended Sides', new Moves([extendedSidesInReelTime], { bars: 16 }))
  .withBody('Skip Across', new Moves([skipAcross], { bars: 32 }))
  .withBody('Return Chain', new Moves([returnChain], { bars: 16 }))
  .withBody('Back to Back', new Moves([backToBack, topsDanceAroundCoupleOnLeft], { bars: 16 }))
  .withFigure('Advance and Retire', advanceAndRetireFigure())
  .withFigure("Ladies' Chain", ladiesChainFigure())
  .withFigure('Finish', finishFigure())
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Lead Around'],
      ...body,
      figures['Advance and Retire'],
      ...body,
      figures["Ladies' Chain"],
      ...body,
      figures['Finish'],
    ]
  })
