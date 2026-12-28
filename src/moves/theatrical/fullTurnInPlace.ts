import { Turns } from '../../enums'
import { turn } from '../core/actions'
import { perform } from '../core/perform'
import type { DanceMasterInstance } from '../../types'

export const fullTurnInPlace = (danceMaster: DanceMasterInstance, numBeats = 4): Promise<void> =>
  perform(danceMaster, [turn(Turns.RIGHT, 360, { beats: numBeats, fullTurn: true })], { title: 'Full Turn' })
