import { CeiliDance } from './dance'
import {
  Moves,
  leftWheel,
  rightWheel,
  risingStepOnTheDiagonal,
  swingToNextCouplesPlace,
  upTheCentreAndRings,
} from '../moves'

export const hasteToTheWedding = new CeiliDance('Haste to the Wedding')
  .withPart('Rising Step', new Moves([risingStepOnTheDiagonal], { bars: 4 }))
  .withPart('Right Wheel', new Moves([rightWheel], { bars: 4 }))
  .withPart('Rising Step', new Moves([risingStepOnTheDiagonal], { bars: 4 }))
  .withPart('Left Wheel', new Moves([leftWheel], { bars: 4 }))
  .withPart('Up the Centre and Rings', new Moves([upTheCentreAndRings], { bars: 16 }))
  // Ready for the couple on the other side
  .withPart('Swing Out', new Moves([swingToNextCouplesPlace], { bars: 8 }))
