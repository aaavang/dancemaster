import { Directions, EndFacing, Formations, Role } from '../../enums'
import { travel } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotAfterQuarters, spotOf } from '../core/spots'
import type { Direction } from '../../types'

/** The leads go on to the lead's place in the next couple, inside whoever is standing in between */
const leadsPassOn = (direction: Direction, title: string): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotOf(dancer)
      const end = positionManager.get(getDanceMaster().state.formation, spotAfterQuarters(dancer, direction, 1))
      const between = direction === Directions.RIGHT
        ? [{ ahead: -110, right: 20 }, { ahead: -90, right: 100 }]
        : [{ ahead: -90, right: -110 }, { ahead: 0, right: -110 }]
      return [travel([...between.map((point) => pointSeenFrom(spot, point)), end], { beats: 4, endFacing: EndFacing.PARTNER })]
    },
    { title, whosActive: Role.LEAD },
  )

export const leadsPassOnToTheRight = (): Promise<void> => leadsPassOn(Directions.RIGHT, 'Leads Pass On to the Right')
export const leadsPassOnToTheLeft = (): Promise<void> => leadsPassOn(Directions.LEFT, 'Leads Pass On to the Left')

declareFormation([leadsPassOnToTheLeft, leadsPassOnToTheRight], Formations.EIGHT_HAND_SQUARE)
