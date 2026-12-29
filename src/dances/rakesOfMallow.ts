import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  leftsLinkArmsIntoMiddle,
  leftsSwingWithCenter,
  leftsSwingWithOpposite,
  triosSwingOut,
} from '../moves'

/** Each trio is a gentleman, on the left, with two ladies on his right */
export const rakesOfMallow = new CeiliDance('Rakes of Mallow')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Swing with Opposite Lady', new Moves([leftsSwingWithOpposite], { bars: 8 }))
  .withPart('Swing with Lady on Right', new Moves([leftsSwingWithCenter], { bars: 8 }))
  .withPart('Link Arms in Centre', new Moves([leftsLinkArmsIntoMiddle], { bars: 8 }))
  // The two ladies have changed places for the next trio
  .withPart('Swing Out', new Moves([triosSwingOut], { bars: 8 }))
