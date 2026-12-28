import { EndFacing, Role, Turns } from './utils'
import { face, turn } from './actions'
import { perform } from './perform'
import { headingToward, turnDancer } from './turn'
import type { Dancer, DanceMasterInstance, Position, RoleName } from '../types'

export const facePartner = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(danceMaster, [face(EndFacing.PARTNER, { beats: 2 })], { title: 'Face Partner', countBeats: false })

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

export const facePosition = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  targetPositionName: Position,
  numBeats = 2,
): Promise<unknown> | undefined => {
  if (dancer.currentNamedPosition === targetPositionName) {
    return
  }

  return turnDancer(dancer, {
    to: headingToward(danceMaster.state, dancer, targetPositionName),
    turn: Turns.SHORTEST,
    beats: numBeats,
  })
}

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
