import { Formations, Relationships, Turns } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { pullBy } from './pullBy'
import type { LeftOrRight } from '../../types'

/** Swap places with your corner, the dancer next to you who isn't your partner, without turning, passing right shoulders */
export const pullByCorner = (shoulder: LeftOrRight = Turns.RIGHT, numBeats = 2): Promise<void> =>
  pullBy(Relationships.CORNER, shoulder, {
    title: `Pull By Corner ${shoulder === Turns.RIGHT ? 'Right' : 'Left'}`,
    beats: numBeats,
  })

declareFormation([pullByCorner], Formations.EIGHT_HAND_SQUARE, Formations.ALTERNATING_LINES)
