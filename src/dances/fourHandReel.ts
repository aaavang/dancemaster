import { FigureDance } from './dance'
import {
  Moves,
  downTheCentre,
  firstTopsRingsOfThree,
  fourSevens,
  secondTopsRingsOfThree,
  square,
  topsDanceAround,
  topsHandsAcross,
  topsLadiesChain,
  topsRightAndLeftChain,
} from '../moves'
import { leadAroundFigure } from './shared'

export const fourHandReel = new FigureDance('Four-Hand Reel')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody('Square', new Moves([square], { bars: 16 }))
  .withBody('Four Sevens', new Moves([fourSevens], { bars: 8 }))
  .withBody('Hands Across', new Moves([topsHandsAcross], { bars: 8 }))
  .withBody('Down the Centre', new Moves([downTheCentre], { bars: 8 }))
  .withBody('Right and Left Chain', new Moves([topsRightAndLeftChain], { bars: 8 }))
  .withFigure(
    'Figure of Eight and Rings of Three',
    new Moves([firstTopsRingsOfThree, secondTopsRingsOfThree], { bars: 64 }),
  )
  .withFigure("Ladies' Chain", new Moves([topsLadiesChain, topsDanceAround], { bars: 16 }))
  .withFigure('Finish', leadAroundFigure())
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Lead Around'],
      ...body,
      figures['Figure of Eight and Rings of Three'],
      ...body,
      figures["Ladies' Chain"],
      ...body,
      figures['Finish'],
    ]
  })
