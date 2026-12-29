import { FigureDance } from './dance'
import {
  Moves,
  backToBack,
  couplesChangePlacesTopsLeft,
  couplesChangePlacesTopsRight,
  fastTurnPartnerOnceByTheRight,
  followsHandsAcross,
  followsWheelWithPartner,
  leadsHandsAcross,
  leadsWheelWithPartner,
  returnChain,
  topsDanceAroundCoupleOnLeft,
  twoThreesToTheRight,
} from '../moves'
import { advanceAndRetireFigure, finishFigure, ladiesChainFigure, leadAroundFigure } from './shared'

export const morrisReel = new FigureDance('Morris Reel')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody(
    'Sides',
    new Moves([
      // Tops with the couple on their right and back, then with the couple on their left and back
      couplesChangePlacesTopsRight,
      twoThreesToTheRight,
      couplesChangePlacesTopsLeft,
      twoThreesToTheRight,
      couplesChangePlacesTopsLeft,
      twoThreesToTheRight,
      couplesChangePlacesTopsRight,
      twoThreesToTheRight,
    ], { bars: 16 }),
  )
  .withBody(
    'Hands Across',
    new Moves([
      followsHandsAcross,
      followsWheelWithPartner,
      fastTurnPartnerOnceByTheRight,
      leadsHandsAcross,
      leadsWheelWithPartner,
      fastTurnPartnerOnceByTheRight,
    ], { bars: 32 }),
  )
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
