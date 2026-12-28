import { EndFacing } from '../../enums'
import { face } from '../core/actions'
import { perform } from '../core/perform'

export const facePartner = (): Promise<void> =>
  perform([face(EndFacing.PARTNER, { beats: 2 })], { title: 'Face Partner', countBeats: false })
