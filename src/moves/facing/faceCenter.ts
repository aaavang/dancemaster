import { EndFacing, Role } from '../../enums'
import { face } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { WITH_COUPLES } from '../core/formationSets'
import { perform } from '../core/perform'
import type { RoleName } from '../../types'

const CENTER_TITLES: Partial<Record<RoleName, string>> = {
  [Role.LEAD]: 'Leads Face Center',
  [Role.FOLLOW]: 'Follows Face Center',
}

const faceCenterAs = (whosActive: RoleName): Promise<void> =>
  perform([face(EndFacing.CENTER, { beats: 2 })], {
    title: CENTER_TITLES[whosActive] ?? 'Face Center',
    whosActive,
    countBeats: false,
  })

export const faceCenter = (): Promise<void> => faceCenterAs(Role.ALL)
export const leadsFaceCenter = (): Promise<void> => faceCenterAs(Role.LEAD)
export const followsFaceCenter = (): Promise<void> => faceCenterAs(Role.FOLLOW)

declareFormation([leadsFaceCenter, followsFaceCenter], ...WITH_COUPLES)
