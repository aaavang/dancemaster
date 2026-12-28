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

export const wallsOfLimerick = new CeiliDance('Walls of Limerick').withMoves(
  new Moves([
    // Step 1: Advance and Retire (twice)
    advanceAndRetire,
    advanceAndRetire,
    // Step 2: Half Right and Left
    followsCrossOver,
    twoThreesToTheRight,
    leadsCrossOver,
    twoThreesToTheRight,
    // Step 3: Dance with opposite
    simultaneously(leadsSidestepOneWayLeft, followsSidestepOneWayRight),
    simultaneously(leadsTwoThreesToTheLeft, followsTwoThreesToTheRight),
    simultaneously(leadsSidestepOneWayRight, followsSidestepOneWayLeft),
    simultaneously(leadsTwoThreesToTheRight, followsTwoThreesToTheLeft),
    // Step 4: Dance around (progress to next couple)
    aroundTheHouseToProgress,
  ]),
)
