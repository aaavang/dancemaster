import { CeiliDance } from './dance'
import { Moves, advanceAndRetire, couplesSidestepAcross, foursHandsAcross, foursPassThrough } from '../moves'

export const siegeOfEnnis = new CeiliDance('Siege of Ennis')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Sides', new Moves([couplesSidestepAcross], { bars: 8 }))
  .withPart('Hands Across', new Moves([foursHandsAcross], { bars: 8 }))
  // Finish facing out, towards the next line of four
  .withPart('Advance, Retire and Pass Through', new Moves([foursPassThrough], { bars: 8 }))
