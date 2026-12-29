import { Formations } from '../../enums'
import type { Formation } from '../../types'

// Formations that many moves have in common, to use with `declareFormation`. The first one is where the
// Move Explorer shows a move, unless you choose another.

/** Everywhere with leads and follows, so everywhere but in trios */
export const WITH_COUPLES: readonly Formation[] = [
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.TWO_COUPLE_LINES,
  Formations.THREE_COUPLE_LINES,
  Formations.FIVE_COUPLE_LINES,
  Formations.SIX_COUPLE_LINES,
  Formations.ALTERNATING_LINES,
  Formations.THREE_COUPLE_RING,
  Formations.SIX_COUPLE_RING,
  Formations.EIGHT_COUPLE_RING,
]

/** Where all the couples can swing or turn at once. In the longest lines, they'd bump into the couples next to them. */
export const ROOM_TO_TURN_PARTNER: readonly Formation[] = WITH_COUPLES.filter(
  (formation) => formation !== Formations.FIVE_COUPLE_LINES && formation !== Formations.SIX_COUPLE_LINES,
)

/** Where everyone also has a corner to turn, and the couples go around the set in order */
export const ROOM_TO_TURN_CORNER: readonly Formation[] = ROOM_TO_TURN_PARTNER.filter(
  (formation) => formation !== Formations.ALTERNATING_LINES,
)

/** Where partners stand next to each other, rather than across from each other in lines */
export const PARTNERS_SIDE_BY_SIDE: readonly Formation[] = [
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.THREE_COUPLE_RING,
  Formations.SIX_COUPLE_RING,
  Formations.EIGHT_COUPLE_RING,
]

/** Where there are top couples facing each other */
export const WITH_TOPS: readonly Formation[] = [
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.EIGHT_COUPLE_RING,
]

/** Where there are side couples facing each other */
export const WITH_SIDES: readonly Formation[] = [Formations.EIGHT_HAND_SQUARE, Formations.EIGHT_COUPLE_RING]

/** The square, with or without its sides */
export const SQUARE_SETS: readonly Formation[] = [Formations.EIGHT_HAND_SQUARE, Formations.TWO_FACING_TWO]
