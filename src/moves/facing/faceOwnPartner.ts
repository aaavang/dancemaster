import { Relationships } from '../../enums'
import { face } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { WITH_COUPLES } from '../core/formationSets'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { headingBetween } from '../core/turn'
import { poseOf } from '../core/whereabouts'

/**
 * Turn to the partner you started the dance with, wherever in the set the two of you are now, the shortest way and on
 * the spot. It has no beats of its own in the music.
 */
export const faceOwnPartner = (): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const partner = danceMaster.getPositionNameFromRelationship(dancer.role, Relationships.PARTNER)
      return [face(headingBetween(poseOf(dancer), poseOf(danceMaster.state.dancers[partner])), { beats: 2 })]
    },
    { title: 'Face Own Partner', countBeats: false },
  )

declareFormation([faceOwnPartner], ...WITH_COUPLES)
