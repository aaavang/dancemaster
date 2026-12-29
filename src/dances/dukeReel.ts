import { FigureDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  defineMove,
  firstAndSecondCoupleChain,
  firstCoupleFigureOfEight,
  fullChainInBeats,
  linkLeftArmsWithCornerOnce,
  linkRightArmsWithPartnerOnce,
  quarterCircleLeft,
  quarterCircleRight,
  secondAndThirdCoupleChain,
  secondCoupleFigureOfEight,
  swingAroundTheRing,
  switchWithCorner,
  switchWithPartner,
  thirdAndFirstCoupleChain,
  thirdCoupleFigureOfEight,
  twoThreesToTheLeft,
  twoThreesToTheRight,
} from '../moves'
import { EndFacing, MoveTraits } from '../enums'

const interlace = defineMove('interlace', () => fullChainInBeats(16, EndFacing.CENTER), MoveTraits.SPINS)

export const dukeReel = new FigureDance('Duke Reel')
  .withFigure(
    'Rings',
    new Moves([quarterCircleRight, twoThreesToTheRight, quarterCircleLeft, twoThreesToTheLeft], { bars: 8 }),
  )
  .withBody(
    'Sides',
    new Moves([
      switchWithPartner,
      twoThreesToTheRight,
      switchWithPartner,
      twoThreesToTheRight,
      switchWithCorner,
      twoThreesToTheRight,
      switchWithCorner,
      twoThreesToTheRight,
    ], { bars: 16 }),
  )
  .withBody(
    'Link Arms',
    new Moves([
      linkRightArmsWithPartnerOnce,
      linkLeftArmsWithCornerOnce,
      linkRightArmsWithPartnerOnce,
      linkLeftArmsWithCornerOnce,
    ], { bars: 8 }),
  )
  .withBody('Interlace', new Moves([interlace], { bars: 8 }))
  .withBody('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withFigure(
    'Figure of Eight',
    new Moves([firstCoupleFigureOfEight, secondCoupleFigureOfEight, thirdCoupleFigureOfEight], { bars: 48 }),
  )
  .withFigure(
    'Right and Left Chain',
    new Moves([firstAndSecondCoupleChain, secondAndThirdCoupleChain, thirdAndFirstCoupleChain], { bars: 48 }),
  )
  .withFigure('Finish', new Moves([swingAroundTheRing], { bars: 8 }))
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Rings'],
      ...body,
      figures['Figure of Eight'],
      ...body,
      figures['Right and Left Chain'],
      ...body,
      figures['Finish'],
    ]
  })
