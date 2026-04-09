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
import type { MoveFunction } from '../types'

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
    simultaneously(4, leadsSidestepOneWayLeft, followsSidestepOneWayRight),
    simultaneously(4, leadsTwoThreesToTheLeft, followsTwoThreesToTheRight),
    simultaneously(4, leadsSidestepOneWayRight, followsSidestepOneWayLeft),
    simultaneously(4, leadsTwoThreesToTheRight, followsTwoThreesToTheLeft),
    // Step 4: Dance around (progress to next couple)
    aroundTheHouseToProgress,
  ] as MoveFunction[]),
)
