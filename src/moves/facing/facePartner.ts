import { Relationships } from '../../enums'
import { face } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { headingTo } from '../core/whereabouts'

/** Turn to your partner the shortest way, on the spot. It has no beats of its own in the music. */
export const facePartner = (): Promise<void> =>
  perform((dancer) => [face(headingTo(dancer, Relationships.PARTNER), { beats: 2 })], { title: 'Face Partner', countBeats: false })

declareFormation([facePartner], ...PARTNERS_SIDE_BY_SIDE)
