import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  gatesDownTheCentre,
  gatesUpTheCentre,
  passThroughPartner,
  rightAndLeftWheels,
  ringsOfNeighboursToTheLeft,
  ringsOfNeighboursToTheRight,
  swingToNextCouplesPlace,
  telescope,
} from '../moves'

export const gatesOfDerry = new CeiliDance('Gates of Derry')
  .withPart(
    'Advance and Retire',
    new Moves([advanceAndRetire, passThroughPartner, advanceAndRetire, passThroughPartner], { bars: 16 }),
  )
  .withPart('The Gates', new Moves([gatesDownTheCentre], { bars: 8 }))
  .withPart('Rings', new Moves([ringsOfNeighboursToTheRight], { bars: 8 }))
  .withPart('The Gates', new Moves([gatesUpTheCentre], { bars: 8 }))
  .withPart('Rings', new Moves([ringsOfNeighboursToTheLeft], { bars: 8 }))
  .withPart('Telescope', new Moves([telescope], { bars: 16 }))
  .withPart('Right and Left Wheel', new Moves([rightAndLeftWheels], { bars: 8 }))
  .withPart('Swing Around', new Moves([swingToNextCouplesPlace], { bars: 8 }))
