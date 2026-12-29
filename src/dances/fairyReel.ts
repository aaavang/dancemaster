import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  centersLinkArms,
  centersTurnPartners,
  ringOfTriosToTheLeft,
  ringOfTriosToTheRight,
  slipSidesOnTheLeft,
  slipSidesOnTheRight,
  squareAndDiamond,
  triosArches,
  triosPassThrough,
} from '../moves'

export const fairyReel = new CeiliDance('Fairy Reel')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Rings', new Moves([ringOfTriosToTheRight], { bars: 8 }))
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Rings', new Moves([ringOfTriosToTheLeft], { bars: 8 }))
  .withPart('Slip Sides', new Moves([slipSidesOnTheRight, slipSidesOnTheLeft], { bars: 16 }))
  .withPart('Link Arms', new Moves([centersLinkArms, centersTurnPartners], { bars: 16 }))
  .withPart('Square', new Moves([squareAndDiamond], { bars: 16 }))
  .withPart('Arches', new Moves([triosArches], { bars: 8 }))
  // Finish facing out, towards the next trio
  .withPart('Advance, Retire and Pass Through', new Moves([triosPassThrough], { bars: 8 }))
