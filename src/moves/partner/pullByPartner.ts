import { Formations, Relationships, Turns } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { pullBy } from './pullBy'
import type { LeftOrRight } from '../../types'

/** Swap places with your partner without turning, passing right shoulders */
export const pullByPartner = (shoulder: LeftOrRight = Turns.RIGHT, numBeats = 4): Promise<void> =>
  pullBy(Relationships.PARTNER, shoulder, {
    title: `Pull By ${shoulder === Turns.RIGHT ? 'Right' : 'Left'}`,
    beats: numBeats,
  })

declareFormation(
  [pullByPartner],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.TWO_COUPLE_LINES,
  Formations.THREE_COUPLE_LINES,
  Formations.FIVE_COUPLE_LINES,
  Formations.SIX_COUPLE_LINES,
  Formations.ALTERNATING_LINES,
  Formations.THREE_COUPLE_RING,
)
