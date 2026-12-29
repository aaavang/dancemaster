import { Role, Turns } from '../../enums'
import { turn } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { WITH_COUPLES } from '../core/formationSets'
import { perform } from '../core/perform'
import type { RoleName } from '../../types'

export const turnAround = (whosActive: RoleName): Promise<void> =>
  perform([turn(Turns.RIGHT, 180, { beats: 4 })], {
    title: 'Turn Around',
    whosActive,
    onFinish: (dancer) => {
      dancer.turnedAround = !dancer.turnedAround
    },
  })

export const leadsTurnAround = (): Promise<void> => turnAround(Role.LEAD)
export const followsTurnAround = (): Promise<void> => turnAround(Role.FOLLOW)
export const allTurnAround = (): Promise<void> => turnAround(Role.ALL)

declareFormation([leadsTurnAround, followsTurnAround], ...WITH_COUPLES)
