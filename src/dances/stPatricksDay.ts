import { FigureDance } from './dance'
import { EndFacing, MoveTraits } from '../enums'
import {
  Moves,
  chainBackToPartner,
  defineMove,
  doubleQuarterChain,
  extendedSides,
  fastTurnPartnerOnceByTheRight,
  followsChangeWithNextCouple,
  followsTwoThreesToTheRight,
  fullChainInBeats,
  leadAroundAndReturn,
  leadAroundAndSwingHome,
  leadsChangeWithNextCouple,
  leadsTwoThreesToTheRight,
  sides,
  sidesAdvanceAndRetire,
  sidesDanceAround,
  sidesLadiesChain,
  simultaneously,
  topsAdvanceAndRetire,
  topsDanceAround,
  topsLadiesChain,
} from '../moves'

const halfRightAndLeft = [
  fastTurnPartnerOnceByTheRight,
  simultaneously('Leads Change Places', leadsChangeWithNextCouple, followsTwoThreesToTheRight),
  simultaneously('Follows Change Places', followsChangeWithNextCouple, leadsTwoThreesToTheRight),
]

// The second part of the tune is 14 bars long, so most of the Body is too
const chainAllTheWay = defineMove('fullChain', () => fullChainInBeats(28, EndFacing.CENTER), MoveTraits.SPINS)

export const stPatricksDay = new FigureDance("St. Patrick's Day")
  .withFigure('Lead Around', new Moves([leadAroundAndReturn], { bars: 16 }))
  .withBody('Sides, Half Right and Left', new Moves([sides, ...halfRightAndLeft], { bars: 14 }))
  .withBody('Double Quarter Chain', new Moves([doubleQuarterChain], { bars: 16 }))
  .withBody(
    'Extended Sides',
    new Moves([extendedSides, chainBackToPartner], { bars: 14 }),
  )
  .withBody('Full Chain', new Moves([chainAllTheWay], { bars: 14 }))
  .withFigure('Tops Advance and Retire', new Moves([topsAdvanceAndRetire, topsAdvanceAndRetire, topsDanceAround], { bars: 16 }))
  .withFigure('Sides Advance and Retire', new Moves([sidesAdvanceAndRetire, sidesAdvanceAndRetire, sidesDanceAround], { bars: 16 }))
  .withFigure("Tops Ladies' Chain", new Moves([topsLadiesChain, topsDanceAround], { bars: 16 }))
  .withFigure("Sides Ladies' Chain", new Moves([sidesLadiesChain, sidesDanceAround], { bars: 16 }))
  .withFigure('Finish', new Moves([leadAroundAndSwingHome], { bars: 16 }))
  .withSteps(({ figures, bodies }) => {
    const body = [
      // Everyone changes places the first time, and gets back home the second
      bodies['Sides, Half Right and Left'],
      bodies['Sides, Half Right and Left'],
      bodies['Double Quarter Chain'],
      bodies['Extended Sides'],
      bodies['Full Chain'],
    ]
    return [
      figures['Lead Around'],
      ...body,
      figures['Tops Advance and Retire'],
      ...body,
      figures['Sides Advance and Retire'],
      ...body,
      figures["Tops Ladies' Chain"],
      ...body,
      figures["Sides Ladies' Chain"],
      ...body,
      figures['Finish'],
    ]
  })
