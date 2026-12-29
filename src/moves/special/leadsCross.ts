import { Couples, EndFacing, Formations, Role, StepDirections } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { WITH_SIDES, WITH_TOPS } from '../core/formationSets'
import { crossByTheShoulder } from './crossByTheShoulder'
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
  crossByTheShoulder(shoulder, {
    title,
    whosActive,
    passingDistance: PASSING_DISTANCE,
    endFacing: EndFacing.PARTNER,
  })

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

declareFormation([topLeadsCrossByTheRight, topLeadsCrossByTheLeft], ...WITH_TOPS)
declareFormation([sideLeadsCrossByTheRight, sideLeadsCrossByTheLeft], ...WITH_SIDES)
declareFormation(
  [leadsCrossByTheRight],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.THREE_COUPLE_RING,
)
