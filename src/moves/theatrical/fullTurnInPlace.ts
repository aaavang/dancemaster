import { Turns } from '../../enums'
import { turn } from '../core/actions'
import { perform } from '../core/perform'

export const fullTurnInPlace = (numBeats = 4): Promise<void> =>
  perform([turn(Turns.RIGHT, 360, { beats: numBeats, fullTurn: true })], { title: 'Full Turn' })
