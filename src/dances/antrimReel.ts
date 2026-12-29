import { CeiliDance } from './dance'
import { EndFacing, MoveTraits, Relationships, Turns } from '../enums'
import {
  Moves,
  advanceAndTurnBack,
  defineMove,
  heyes,
  sidestepDownTheCentre,
  sidestepWithOpposite,
  swingOutToNextCouple,
  topsHandsAcross,
  topsLeftHandsAcross,
  turnByHand,
  turnPartnerHalfwayByTheLeftEndFacingCenter,
} from '../moves'

/** Half a turn in two threes, so your partner's place is as far as you go before changing hands */
const rightHandToPartnersPlace = defineMove('rightHandToPartnersPlace', () =>
  turnByHand(Relationships.PARTNER, Turns.RIGHT, {
    title: 'Turn Partner Halfway RIGHT',
    halves: 1,
    beats: 4,
    endFacing: EndFacing.PARTNER,
  }), MoveTraits.SPINS)

export const antrimReel = new CeiliDance('Antrim Reel')
  .withPart('Advance and Return', new Moves([advanceAndTurnBack], { bars: 4 }))
  .withPart(
    'Right and Left Half-turn',
    new Moves([rightHandToPartnersPlace, turnPartnerHalfwayByTheLeftEndFacingCenter], { bars: 4 }),
  )
  .withPart('Sidestep and Heyes', new Moves([heyes], { bars: 16 }))
  .withPart('Dance Down Centre', new Moves([sidestepDownTheCentre], { bars: 8 }))
  .withPart('Right and Left Wheels', new Moves([topsHandsAcross], { bars: 8 }))
  .withPart('Sidestep with Opposite', new Moves([sidestepWithOpposite], { bars: 8 }))
  .withPart('Left and Right Wheels', new Moves([topsLeftHandsAcross], { bars: 8 }))
  // Finish facing out, towards the next couple
  .withPart('Swing Out to Next Couple', new Moves([swingOutToNextCouple], { bars: 8 }))
