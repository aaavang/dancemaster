import { EndFacing } from '../../enums'
import { face } from '../core/actions'
import { perform } from '../core/perform'
import type { DanceMasterInstance } from '../../types'

export const facePartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(danceMaster, [face(EndFacing.PARTNER, { beats: 2 })], { title: 'Face Partner', countBeats: false })
