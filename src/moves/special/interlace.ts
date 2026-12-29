import { Directions, EndFacing, Formations, MoveTraits, Role } from '../../enums'
import { travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotAfterQuarters, spotOf } from '../core/spots'

type Side = typeof Role.LEAD | typeof Role.FOLLOW

// The way the leads go, in full-size pixels from the middle of the set: `right` is towards their partner, and the
// follow beyond is at 200 to the right. The follows go the mirror image of this.
const IN_FRONT_OF_PARTNER = [{ ahead: -110, right: 20 }, { ahead: -105, right: 110 }, { ahead: -110, right: 210 }]
const BEHIND_AND_AROUND = [{ ahead: 0, right: 300 }, { ahead: 110, right: 300 }, { ahead: 185, right: 215 }]
const BACK_IN_FRONT = [{ ahead: 130, right: 115 }, { ahead: 10, right: 105 }]
const BEHIND_PARTNER = [{ ahead: -115, right: 165 }, { ahead: -230, right: 180 }, { ahead: -300, right: 90 }]

/**
 * Dance in front of your partner, behind and around the next one past them, back again and behind your partner to your
 * place. The leads go to their right and the follows to their left.
 */
const interlace = (whosActive: Side): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotOf(dancer)
      const mirror = whosActive === Role.LEAD ? 1 : -1
      const path = [...IN_FRONT_OF_PARTNER, ...BEHIND_AND_AROUND, ...BACK_IN_FRONT, ...BEHIND_PARTNER]
      const points = path.map(({ ahead, right }) => pointSeenFrom(spot, { ahead, right: right * mirror }))
      const home = positionManager.get(getDanceMaster().state.formation, spot)
      return [travel([...points, home], { beats: 16, endFacing: EndFacing.CENTER })]
    },
    { title: whosActive === Role.LEAD ? 'Leads Interlace' : 'Follows Interlace', whosActive },
  )

/**
 * The first half of interlacing, in half the time: the leads go in front of their partner, and behind and around the
 * next follow to finish beside her.
 */
export const leadsInterlaceAndOn = (): Promise<void> =>
  perform(
    (dancer) => {
      const points = [...IN_FRONT_OF_PARTNER, ...BEHIND_AND_AROUND, ...BACK_IN_FRONT]
      const end = positionManager.get(getDanceMaster().state.formation, spotAfterQuarters(dancer, Directions.RIGHT, 1))
      return [
        travel([...points.map((point) => pointSeenFrom(spotOf(dancer), point)), end], {
          beats: 8,
          endFacing: EndFacing.PARTNER,
        }),
      ]
    },
    { title: 'Leads Interlace', whosActive: Role.LEAD },
  )

export const leadsInterlace = (): Promise<void> => interlace(Role.LEAD)
export const followsInterlace = (): Promise<void> => interlace(Role.FOLLOW)

declareTraits([leadsInterlaceAndOn, leadsInterlace, followsInterlace], MoveTraits.SPINS)

declareFormation([leadsInterlace, followsInterlace, leadsInterlaceAndOn], Formations.EIGHT_HAND_SQUARE)
