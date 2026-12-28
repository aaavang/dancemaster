import { Relationships, Turns } from '../../enums'
import { pullBy } from './pullBy'
import type { DanceMasterInstance, LeftOrRight } from '../../types'

export const pullByCorner = (
  danceMaster: DanceMasterInstance,
  shoulder: LeftOrRight = Turns.RIGHT,
  numBeats = 2,
): Promise<void> =>
  pullBy(danceMaster, Relationships.CORNER, shoulder, {
    title: `Pull By Corner ${shoulder === Turns.RIGHT ? 'Right' : 'Left'}`,
    beats: numBeats,
  })
