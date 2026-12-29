import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { turnWith } from './turnWith'

/** From wherever the two of you are, take your own partner's right hand and turn into your home places */
export const turnPartnerIntoPlace = (): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const { formation, dancers } = danceMaster.state
      const partner = danceMaster.getPositionNameFromRelationship(dancer.role, Relationships.PARTNER)
      return [
        turnWith(dancer, dancers[partner], Turns.RIGHT, {
          beats: 4,
          degrees: 270,
          endAt: positionManager.get(formation, dancer.role),
          otherEndAt: positionManager.get(formation, partner),
          endFacing: EndFacing.CENTER,
          // Follows keep going over their right shoulder
          turnOut: danceMaster.isLead(dancer.role) ? undefined : Turns.RIGHT,
        }),
      ]
    },
    { title: 'Turn Partner into Place' },
  )

declareTraits([turnPartnerIntoPlace], MoveTraits.SPINS)
