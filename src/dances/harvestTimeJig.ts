import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  risingStep,
  sidestepOneWayLeft,
  sidestepOneWayRight,
  stepAndTurnOnTheLeft,
  stepAndTurnOnTheRight,
  triosLeftHandsAcross,
  triosPassThrough,
  triosRightHandsAcross,
} from '../moves'

export const harvestTimeJig = new CeiliDance('Harvest-Time Jig')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Sides', new Moves([sidestepOneWayRight, risingStep, sidestepOneWayLeft, risingStep], { bars: 8 }))
  .withPart('Right Hands Across', new Moves([triosRightHandsAcross], { bars: 8 }))
  .withPart('Sides', new Moves([sidestepOneWayLeft, risingStep, sidestepOneWayRight, risingStep], { bars: 8 }))
  .withPart('Left Hands Across', new Moves([triosLeftHandsAcross], { bars: 8 }))
  .withPart('Step and Turn', new Moves([stepAndTurnOnTheRight, stepAndTurnOnTheLeft], { bars: 16 }))
  // Finish facing out, towards the next trio
  .withPart('Advance, Retire and Pass Through', new Moves([triosPassThrough], { bars: 8 }))
