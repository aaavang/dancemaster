import { FigureDance } from './dance'
import {
  EndFacing,
  MoveTraits,
  Relationships,
  Turns,
} from '../enums'
import {
  Moves,
  backToBack,
  couplesChangePlacesTopsLeft,
  couplesChangePlacesTopsRight,
  defineMove,
  extendedSidesInReelTime,
  fastTurnPartnerOnceByTheRight,
  fullChainInBeats,
  headingToOwnPartner,
  leadsInterlaceAndOn,
  leadsRightHandAcross,
  quarterCircleLeft,
  quarterCircleRight,
  sideLeadsFigureOfEight,
  sidesCircleBackToBack,
  sidesDanceAround,
  sidesRightHandAcross,
  switchWithPartner,
  topLeadsFigureOfEight,
  topsCircleBackToBack,
  topsDanceAround,
  topsRightHandAcross,
  turnByHand,
  turnPartnerIntoPlace,
  twoThreesToTheLeft,
  twoThreesToTheRight,
} from '../moves'
import { finishFigure, leadAroundFigure } from './shared'

// The chain leaves time to turn your partner at the end
const chainAllTheWay = defineMove('fullChain', () => fullChainInBeats(28), MoveTraits.SPINS)

/** The leads turn whoever they are standing next to by the left */
const turnNextFollow = (beats: number, endFacing: typeof EndFacing.CENTER | typeof headingToOwnPartner) =>
  defineMove('turnNextFollow', () =>
    turnByHand(Relationships.PARTNER, Turns.LEFT, {
      title: 'Turn the Next Follow by the LEFT',
      halves: 2,
      beats,
      endFacing,
    }), MoveTraits.SPINS)

const ringRightAndLeft = [quarterCircleRight, twoThreesToTheRight, quarterCircleLeft, twoThreesToTheLeft]

export const crossReel = new FigureDance('The Cross Reel')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody('Extended Sides', new Moves([extendedSidesInReelTime], { bars: 16 }))
  .withBody('Full Chain', new Moves([chainAllTheWay, fastTurnPartnerOnceByTheRight], { bars: 16 }))
  .withBody(
    'Leads Interlace',
    new Moves([
      leadsInterlaceAndOn,
      turnNextFollow(8, EndFacing.CENTER),
      // Out of the middle to the same follow again
      leadsRightHandAcross,
      turnNextFollow(4, headingToOwnPartner),
      turnPartnerIntoPlace,
    ], { bars: 16 }),
  )
  .withBody('Back to Back', new Moves([backToBack], { bars: 8 }))
  .withBody(
    'Exchange Places',
    new Moves([
      couplesChangePlacesTopsLeft,
      switchWithPartner,
      couplesChangePlacesTopsRight,
      switchWithPartner,
    ], { bars: 8 }),
  )
  .withFigure(
    'Figure of Eight and Ring',
    new Moves([topLeadsFigureOfEight, ...ringRightAndLeft, sideLeadsFigureOfEight, ...ringRightAndLeft], { bars: 32 }),
  )
  .withFigure(
    'Circle Round and Hands Across',
    new Moves([
      topsCircleBackToBack,
      topsRightHandAcross,
      topsDanceAround,
      sidesCircleBackToBack,
      sidesRightHandAcross,
      sidesDanceAround,
    ], { bars: 32 }),
  )
  .withFigure('Finish', finishFigure())
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Lead Around'],
      ...body,
      figures['Figure of Eight and Ring'],
      ...body,
      figures['Circle Round and Hands Across'],
      ...body,
      figures['Finish'],
    ]
  })
