import { FigureDance } from './dance'
import { MoveTraits, Relationships, Turns } from '../enums'
import {
  Moves,
  couplesChangePlacesTopsRight,
  defineMove,
  doubleQuarterChain,
  firstSidesCircleAndCross,
  firstSidesSidestepInAndCircle,
  firstTopsCircleAndCross,
  firstTopsSidestepInAndCircle,
  followsInterlace,
  followsRightHandAcross,
  headingToOwnPartner,
  leadsInterlace,
  leadsRightHandAcrossAndOn,
  secondSidesCircleAndCross,
  secondSidesSidestepInAndCircle,
  secondTopsCircleAndCross,
  secondTopsSidestepInAndCircle,
  stampClapAndChangePlaces,
  turnByHand,
  turnPartnerIntoPlace,
  twoThreesToTheRight,
} from '../moves'
import { finishFigure, ladiesChainFigure, leadAroundFigure } from './shared'

/** Out of the middle, turn the dancer next to you who isn't your partner by the left, and look at your partner */
const turnNextDancer = (other: typeof Relationships.PARTNER | typeof Relationships.CORNER) =>
  defineMove('turnNextDancer', () =>
    turnByHand(other, Turns.LEFT, {
      title: 'Turn the Next Dancer by the LEFT',
      halves: 2,
      beats: 4,
      endFacing: headingToOwnPartner,
    }), MoveTraits.SPINS)

const onToTheNextPlaces = [couplesChangePlacesTopsRight, twoThreesToTheRight]

export const highCauledCap = new FigureDance('High-Cauled Cap')
  .withFigure('Lead Around', leadAroundFigure())
  .withBody(
    'Sides',
    // All the way around the set, tops one way and sides the other
    new Moves([...onToTheNextPlaces, ...onToTheNextPlaces, ...onToTheNextPlaces, ...onToTheNextPlaces], { bars: 16 }),
  )
  .withBody('Double Quarter Chain', new Moves([doubleQuarterChain], { bars: 16 }))
  .withBody(
    'Follows Interlace',
    new Moves([
      followsInterlace,
      followsRightHandAcross,
      turnNextDancer(Relationships.CORNER),
      turnPartnerIntoPlace,
    ], { bars: 16 }),
  )
  .withBody(
    'Leads Interlace',
    new Moves([
      leadsInterlace,
      // This takes them past their partner, into the next lead's place
      leadsRightHandAcrossAndOn,
      turnNextDancer(Relationships.PARTNER),
      turnPartnerIntoPlace,
    ], { bars: 16 }),
  )
  .withBody('Stamp and Clap', new Moves([stampClapAndChangePlaces], { bars: 16 }))
  .withFigure(
    'Sidestep In and Circle',
    new Moves([
      firstTopsSidestepInAndCircle,
      secondTopsSidestepInAndCircle,
      firstSidesSidestepInAndCircle,
      secondSidesSidestepInAndCircle,
    ], { bars: 64 }),
  )
  .withFigure(
    'Circle and Cross',
    new Moves([
      firstTopsCircleAndCross,
      secondTopsCircleAndCross,
      firstSidesCircleAndCross,
      secondSidesCircleAndCross,
    ], { bars: 96 }),
  )
  .withFigure("Ladies' Chain", ladiesChainFigure())
  .withFigure('Finish', finishFigure())
  .withSteps(({ figures, bodies }) => {
    const body = Object.values(bodies)
    return [
      figures['Lead Around'],
      ...body,
      figures['Sidestep In and Circle'],
      ...body,
      figures['Circle and Cross'],
      ...body,
      figures["Ladies' Chain"],
      ...body,
      figures['Finish'],
    ]
  })
