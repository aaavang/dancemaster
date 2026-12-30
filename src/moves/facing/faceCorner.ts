import { Relationships } from '../../enums'
import { face } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER } from '../core/formationSets'
import { perform } from '../core/perform'
import { headingTo } from '../core/whereabouts'

/**
 * Turn to your corner, the dancer next to you who isn't your partner, the shortest way and on the spot. It has no beats
 * of its own in the music.
 */
export const faceCorner = (): Promise<void> =>
  perform((dancer) => [face(headingTo(dancer, Relationships.CORNER), { beats: 2 })], { title: 'Face Corner', countBeats: false })

declareFormation([faceCorner], ...ROOM_TO_TURN_CORNER)
