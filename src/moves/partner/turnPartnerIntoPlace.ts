import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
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
        }),
      ]
    },
    { title: 'Turn Partner into Place' },
  )

declareTraits([turnPartnerIntoPlace], MoveTraits.SPINS)

declareFormation([turnPartnerIntoPlace], ...PARTNERS_SIDE_BY_SIDE)
