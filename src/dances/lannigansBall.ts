import { CeiliDance } from './dance'
import {
  Moves,
  flirtation,
  followsRingAndTurnPartner,
  leadAround,
  leadsRingAndTurnPartner,
  linkLeftArmsWithPartnerOnce,
  linkRightArmsWithCornerOnce,
  longRingAnticlockwise,
  longRingClockwise,
  riseAndGrindEndFacingCenter,
  riseAndGrindEndFacingPartner,
  stackUp,
} from '../moves'

export const lannigansBall = new CeiliDance("Lannigan's Ball")
  .withPart('Ring', new Moves([longRingClockwise, longRingAnticlockwise], { bars: 16 }))
  .withPart(
    "Quarter's Hook",
    new Moves([
      linkRightArmsWithCornerOnce,
      linkLeftArmsWithPartnerOnce,
      linkRightArmsWithCornerOnce,
      linkLeftArmsWithPartnerOnce,
    ], { bars: 8 }),
  )
  // First with the dancer on your other side, and then with your partner
  .withPart('Rise and Grind', new Moves([riseAndGrindEndFacingPartner, riseAndGrindEndFacingCenter], { bars: 16 }))
  .withPart('Lead Round in Centre', new Moves([followsRingAndTurnPartner, leadsRingAndTurnPartner], { bars: 16 }))
  .withPart('Flirtation', new Moves([flirtation], { bars: 16 }))
  .withPart('Stack-Up', new Moves([stackUp], { bars: 16 }))
  .withPart('Lead Round', new Moves([leadAround], { bars: 8 }))
  .withPart('Ring', new Moves([longRingClockwise, longRingAnticlockwise], { bars: 16 }))
