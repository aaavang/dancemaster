import { CeiliDance } from './dance'
import {
  Moves,
  leadDownAndCastOff,
  leftWheel,
  rightWheel,
  risingStepOnTheDiagonal,
  swingAroundNextCouple,
} from '../moves'

export const rinceFada = new CeiliDance('Rince Fada')
  .withPart('Rising Step', new Moves([risingStepOnTheDiagonal], { bars: 4 }))
  .withPart('Right Wheel', new Moves([rightWheel], { bars: 4 }))
  .withPart('Rising Step', new Moves([risingStepOnTheDiagonal], { bars: 4 }))
  // The book gives this 8 bars, but Haste to the Wedding has the same wheel in 4, like the one to the right
  .withPart('Left Wheel', new Moves([leftWheel], { bars: 4 }))
  .withPart('Advance Down Centre', new Moves([leadDownAndCastOff], { bars: 8 }))
  // From their new places, and back to them
  .withPart('Dance Around', new Moves([swingAroundNextCouple], { bars: 8 }))
