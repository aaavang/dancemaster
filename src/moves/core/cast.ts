import { Couples, Relationships } from '../../enums'
import { perform } from './perform'
import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import { pointSeenFrom } from './spots'
import type { Action } from './actions'
import type { Dancer, Point, Position } from '../../types'

/** A couple who lead a figure */
export type LeadingCouple = Exclude<keyof typeof Couples, 'TOPS' | 'SIDES' | 'NEXT_TOPS' | 'NEXT_SIDES'>

/** Four dancers in a figure for one couple and the couple opposite, and the floor as the leading couple sees it */
export interface Cast {
  lead: Dancer
  follow: Dancer
  oppositeLead: Dancer
  oppositeFollow: Dancer
  /**
   * A point in full-size pixels from the middle of the set, facing it from the leading couple's place. Their own places
   * are at `ahead` -200 (or -TWO_COUPLES_DISTANCE with only two couples), the lead's at `right` -75 and the follow's at 75.
   */
  at: (ahead: number, right: number) => Point
  /** A heading that many degrees clockwise from looking straight ahead, from the leading couple's place */
  heading: (degrees: number) => number
}

const LEAD_ROLES: Record<LeadingCouple, Position> = {
  [Couples.FIRST_TOPS]: 'first-top-lead',
  [Couples.SECOND_TOPS]: 'second-top-lead',
  [Couples.FIRST_SIDES]: 'first-side-lead',
  [Couples.SECOND_SIDES]: 'second-side-lead',
}

export const castFor = (couple: LeadingCouple): Cast => {
  const danceMaster = getDanceMaster()
  const { dancers, formation } = danceMaster.state
  const leadRole = LEAD_ROLES[couple]
  const followRole = danceMaster.getPositionNameFromRelationship(leadRole, Relationships.PARTNER)
  const { rotation } = positionManager.get(formation, leadRole)
  return {
    lead: dancers[leadRole],
    follow: dancers[followRole],
    oppositeLead: dancers[danceMaster.getPositionNameFromRelationship(followRole, Relationships.OPPOSITE)],
    oppositeFollow: dancers[danceMaster.getPositionNameFromRelationship(leadRole, Relationships.OPPOSITE)],
    at: (ahead, right) => pointSeenFrom(leadRole, { ahead, right }),
    heading: (degrees) => rotation + degrees,
  }
}

/** Give some dancers something of their own to do. Everyone else does `others`, or stands still. */
export const performParts = (
  parts: [Dancer, Action[]][],
  { title = '', others = () => [] }: { title?: string; others?: (dancer: Dancer) => Action[] } = {},
): Promise<void> => {
  const actions = new Map(parts)
  return perform((dancer) => actions.get(dancer) ?? others(dancer), { title })
}
