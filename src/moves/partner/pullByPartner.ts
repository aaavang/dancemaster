import { Relationships, Turns } from '../../enums'
import { pullBy } from './pullBy'
import type { LeftOrRight } from '../../types'

export const pullByPartner = (shoulder: LeftOrRight = Turns.RIGHT, numBeats = 4): Promise<void> =>
  pullBy(Relationships.PARTNER, shoulder, {
    title: `Pull By ${shoulder === Turns.RIGHT ? 'Right' : 'Left'}`,
    beats: numBeats,
  })
