import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  castOffUnderTwoArches,
  leadOffAndUpTheCentre,
  leftAndRightWheels,
  rightAndLeftWheels,
  wavesOfTory as theWaves,
} from '../moves'

export const wavesOfTory = new CeiliDance('Waves of Tory')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Right and Left Hands Across', new Moves([rightAndLeftWheels], { bars: 8 }))
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Left and Right Hands Across', new Moves([leftAndRightWheels], { bars: 8 }))
  // The rest is danced to a march, for as long as it takes
  .withPart('Lead Off to the Right and Up the Centre', new Moves([leadOffAndUpTheCentre], { bars: 16 }))
  .withPart('The Waves', new Moves([theWaves], { bars: 32 }))
  .withPart('Cast Off', new Moves([castOffUnderTwoArches], { bars: 16 }))
