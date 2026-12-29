import { EndFacing } from '../../enums'
import { face } from '../core/actions'
import { perform } from '../core/perform'
import { updateTurnedAround } from '../core/turnedAround'

/** Everyone turns to look out from the set the shortest way, on the spot. It has no beats of its own in the music. */
export const faceAwayFromCenter = (): Promise<void> =>
  perform([face(EndFacing.AWAY_FROM_CENTER, { beats: 2 })], {
    title: 'Face Away from Center',
    countBeats: false,
    onFinish: updateTurnedAround,
  })
