import { EndFacing } from '../../enums'
import { face } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'

export const facePartner = (): Promise<void> =>
  perform([face(EndFacing.PARTNER, { beats: 2 })], { title: 'Face Partner', countBeats: false })

declareFormation([facePartner], ...PARTNERS_SIDE_BY_SIDE)
