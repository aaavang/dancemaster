import { Relationships, Turns } from '../../enums'
import { pullBy } from './pullBy'
import type { LeftOrRight } from '../../types'

export const pullByCorner = (shoulder: LeftOrRight = Turns.RIGHT, numBeats = 2): Promise<void> =>
  pullBy(Relationships.CORNER, shoulder, {
    title: `Pull By Corner ${shoulder === Turns.RIGHT ? 'Right' : 'Left'}`,
    beats: numBeats,
  })
