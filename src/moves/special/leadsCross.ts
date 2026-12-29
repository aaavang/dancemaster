import { Couples, Directions, EndFacing, Role, StepDirections } from '../../enums'
import { travel } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotAfterQuarters, spotOf } from '../core/spots'
import type { LeftOrRight, WhosActive } from '../../types'

// How far to the side of the middle leads pass, in full-size pixels. Enough for all four of them at once.
const PASSING_DISTANCE = 62

interface LeadsCrossOptions {
  title: string
  whosActive?: WhosActive
}

/** Leads dance across to the lead's place opposite, passing the other lead by the right or left shoulder */
export const leadsCross = (
  shoulder: LeftOrRight,
  { title, whosActive = Role.LEAD }: LeadsCrossOptions,
): Promise<void> =>
  perform(
    (dancer) => {
      const right = shoulder === StepDirections.RIGHT ? -PASSING_DISTANCE : PASSING_DISTANCE
      const end = positionManager.get(getDanceMaster().state.formation, spotAfterQuarters(dancer, Directions.RIGHT, 2))
      return [
        travel([pointSeenFrom(spotOf(dancer), { ahead: 0, right }), end], { beats: 4, endFacing: EndFacing.PARTNER }),
      ]
    },
    { title, whosActive },
  )

/** All four leads at once, so they go clockwise around the middle */
export const leadsCrossByTheRight = (): Promise<void> =>
  leadsCross(StepDirections.RIGHT, { title: 'Leads Cross by the Right' })
export const topLeadsCrossByTheRight = (): Promise<void> =>
  leadsCross(StepDirections.RIGHT, { title: 'Top Leads Cross by the Right', whosActive: [Couples.TOPS, Role.LEAD] })
export const topLeadsCrossByTheLeft = (): Promise<void> =>
  leadsCross(StepDirections.LEFT, { title: 'Top Leads Cross by the Left', whosActive: [Couples.TOPS, Role.LEAD] })
export const sideLeadsCrossByTheRight = (): Promise<void> =>
  leadsCross(StepDirections.RIGHT, { title: 'Side Leads Cross by the Right', whosActive: [Couples.SIDES, Role.LEAD] })
export const sideLeadsCrossByTheLeft = (): Promise<void> =>
  leadsCross(StepDirections.LEFT, { title: 'Side Leads Cross by the Left', whosActive: [Couples.SIDES, Role.LEAD] })
