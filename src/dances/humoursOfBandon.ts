import { FigureDance } from './dance'
import {
  Moves,
  firstTopLeadCentreMeet,
  firstTopsAdvanceThroughCentre,
  halfRightAndLeft,
  secondTopLeadCentreMeet,
  secondTopsAdvanceThroughCentre,
  sides,
  topsDanceAround,
  topsLadiesChain,
} from '../moves'
import { leadAroundFigure } from './shared'

export const humoursOfBandon = new FigureDance('Humours of Bandon')
  .withFigure('Lead Around', leadAroundFigure())
  // The couples change ends the first time, and get back home the second
  .withBody('Sides, Half Right and Left', new Moves([sides, halfRightAndLeft, sides, halfRightAndLeft], { bars: 32 }))
  .withFigure('First Couple Advance Through Centre', new Moves([firstTopsAdvanceThroughCentre], { bars: 16 }))
  .withFigure('Second Couple Advance Through Centre', new Moves([secondTopsAdvanceThroughCentre], { bars: 16 }))
  .withFigure('First Couple Centre Meet', new Moves([firstTopLeadCentreMeet], { bars: 16 }))
  .withFigure('Second Couple Centre Meet', new Moves([secondTopLeadCentreMeet], { bars: 16 }))
  .withFigure("Ladies' Chain", new Moves([topsLadiesChain, topsDanceAround], { bars: 16 }))
  .withFigure('Finish', leadAroundFigure())
  .withSteps(({ figures, bodies }) => {
    const body = bodies['Sides, Half Right and Left']
    return [
      figures['Lead Around'],
      body,
      figures['First Couple Advance Through Centre'],
      body,
      figures['Second Couple Advance Through Centre'],
      body,
      figures['First Couple Centre Meet'],
      body,
      figures['Second Couple Centre Meet'],
      body,
      figures["Ladies' Chain"],
      body,
      figures['Finish'],
    ]
  })
