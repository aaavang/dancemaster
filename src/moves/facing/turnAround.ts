import { Role, Turns } from '../../enums'
import { turn } from '../core/actions'
import { perform } from '../core/perform'
import type { DanceMasterInstance, RoleName } from '../../types'

export const turnAround = (danceMaster: DanceMasterInstance, whosActive: RoleName): Promise<void> =>
  perform(danceMaster, [turn(Turns.RIGHT, 180, { beats: 4 })], {
    title: 'Turn Around',
    whosActive,
    onFinish: (dancer) => {
      dancer.turnedAround = !dancer.turnedAround
    },
  })

export const leadsTurnAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  turnAround(danceMaster, Role.LEAD)
export const followsTurnAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  turnAround(danceMaster, Role.FOLLOW)
export const allTurnAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  turnAround(danceMaster, Role.ALL)
