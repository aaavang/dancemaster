import { Relationships } from '../../enums'
import { face } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { headingTo } from '../core/whereabouts'

/**
 * Turn to whoever is your partner now, wherever the two of you are, the shortest way and on the spot. That's someone
 * else after changing partners. It has no beats of its own in the music.
 */
export const faceCurrentPartner = (): Promise<void> =>
  perform((dancer) => [face(headingTo(dancer, Relationships.PARTNER), { beats: 2 })], {
    title: 'Face Partner',
    countBeats: false,
  })

declareFormation([faceCurrentPartner], ...PARTNERS_SIDE_BY_SIDE)
