import { CeiliDance } from './dance'
import {
  Moves,
  simultaneously,
  advanceAndRetire,
  followsCrossOver,
  leadsCrossOver,
  twoThreesToTheRight,
  aroundTheHouseToProgress,
  leadsSidestepOneWayLeft,
  followsSidestepOneWayRight,
  leadsTwoThreesToTheLeft,
  followsTwoThreesToTheRight,
  leadsSidestepOneWayRight,
  followsSidestepOneWayLeft,
  leadsTwoThreesToTheRight,
  followsTwoThreesToTheLeft,
} from '../moves'

export const wallsOfLimerick = new CeiliDance('Walls of Limerick')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart(
    'Half Right and Left',
    new Moves([followsCrossOver, twoThreesToTheRight, leadsCrossOver, twoThreesToTheRight], { bars: 8 }),
  )
  .withPart(
    'Dance with Opposite',
    new Moves([
      simultaneously("Sidestep to Leads' Left", leadsSidestepOneWayLeft, followsSidestepOneWayRight),
      simultaneously('Two Threes', leadsTwoThreesToTheLeft, followsTwoThreesToTheRight),
      simultaneously("Sidestep to Leads' Right", leadsSidestepOneWayRight, followsSidestepOneWayLeft),
      simultaneously('Two Threes', leadsTwoThreesToTheRight, followsTwoThreesToTheLeft),
    ], { bars: 8 }),
  )
  // Finish facing out, towards the next couple
  .withPart('Dance Around', new Moves([aroundTheHouseToProgress], { bars: 8 }))
