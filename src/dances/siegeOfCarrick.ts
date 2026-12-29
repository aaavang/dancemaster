import { CeiliDance } from './dance'
import {
  Moves,
  clapTwice,
  fastSwingOutToNextCouple,
  firstTopsPassThroughAndBack,
  linkRightArmsOnce,
  quarterCircleLeft,
  quarterCircleRight,
  secondTopsPassThroughAndBack,
  topsHandsAcross,
  twoThreesToTheLeft,
  twoThreesToTheRight,
} from '../moves'

export const siegeOfCarrick = new CeiliDance('Siege of Carrick')
  .withPart(
    'Ring',
    new Moves([quarterCircleLeft, twoThreesToTheLeft, quarterCircleRight, twoThreesToTheRight], { bars: 8 }),
  )
  .withPart('Right and Left Wheels', new Moves([topsHandsAcross], { bars: 8 }))
  .withPart(
    'Down Centre and Turn',
    new Moves([firstTopsPassThroughAndBack, clapTwice, linkRightArmsOnce], { bars: 8 }),
  )
  // Finish facing out, towards the next couple
  .withPart(
    'Up Centre and Swing',
    new Moves([secondTopsPassThroughAndBack, clapTwice, fastSwingOutToNextCouple], { bars: 8 }),
  )
