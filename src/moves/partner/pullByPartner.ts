import { Relationships, Turns } from '../../enums'
import { pullBy } from './pullBy'
import type { DanceMasterInstance, LeftOrRight } from '../../types'

export const pullByPartner = (
  danceMaster: DanceMasterInstance,
  shoulder: LeftOrRight = Turns.RIGHT,
  numBeats = 4,
): Promise<void> =>
  pullBy(danceMaster, Relationships.PARTNER, shoulder, {
    title: `Pull By ${shoulder === Turns.RIGHT ? 'Right' : 'Left'}`,
    beats: numBeats,
  })
