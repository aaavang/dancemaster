import { EndFacing, Role } from '../../enums'
import { face } from '../core/actions'
import { perform } from '../core/perform'
import type { DanceMasterInstance, RoleName } from '../../types'

const CENTER_TITLES: Partial<Record<RoleName, string>> = {
  [Role.LEAD]: 'Leads Face Center',
  [Role.FOLLOW]: 'Follows Face Center',
}

const faceCenterAs = (danceMaster: DanceMasterInstance, whosActive: RoleName): Promise<void> =>
  perform(danceMaster, [face(EndFacing.CENTER, { beats: 2 })], {
    title: CENTER_TITLES[whosActive] ?? 'Face Center',
    whosActive,
    countBeats: false,
  })

export const faceCenter = (danceMaster: DanceMasterInstance): Promise<void> => faceCenterAs(danceMaster, Role.ALL)
export const leadsFaceCenter = (danceMaster: DanceMasterInstance): Promise<void> =>
  faceCenterAs(danceMaster, Role.LEAD)
export const followsFaceCenter = (danceMaster: DanceMasterInstance): Promise<void> =>
  faceCenterAs(danceMaster, Role.FOLLOW)
