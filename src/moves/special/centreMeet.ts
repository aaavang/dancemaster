import { Couples, Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { step, travel } from '../core/actions'
import { castFor, performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { oppositeTurn } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import { SIDESTEP_DISTANCE } from '../steps/shared'
import { risingStepBy } from '../theatrical/risingStep'
import type { Action } from '../core/actions'
import type { Cast, LeadingCouple } from '../core/cast'
import type { Dancer, LeftOrRight, Point } from '../../types'

// How far from the middle of the set the two who meet stop, in full-size pixels
const MEETING_DISTANCE = 54

/** The lead and the opposite follow sidestep together, which is towards the lead's `side` */
const sidestepTogether = ({ lead, oppositeFollow }: Cast, side: LeftOrRight, before: [Action[], Action[]], beats: number) =>
  performParts([
    [lead, [...before[0], step(side, SIDESTEP_DISTANCE, { beats })]],
    // They face each other
    [oppositeFollow, [...before[1], step(oppositeTurn(side), SIDESTEP_DISTANCE, { beats })]],
  ])

/** Both of them go back to turn their own partner */
const turnPartners = (
  { lead, follow, oppositeLead, oppositeFollow, heading }: Cast,
  leadHand: LeftOrRight,
  { leadTo, oppositeFollowTo }: { leadTo: Point; oppositeFollowTo: Point },
): Promise<void> => {
  const { formation } = getDanceMaster().state
  const homeOf = (dancer: Dancer) => positionManager.get(formation, dancer.role)
  const turn = (a: Dancer, b: Dancer, hand: LeftOrRight, endA: Point, endFacing: number): [Dancer, Action[]][] => {
    const options = { beats: 8, degrees: 360, endFacing }
    return [
      [a, [turnWith(a, b, hand, { ...options, endAt: endA, otherEndAt: homeOf(b) })]],
      [b, [turnWith(b, a, hand, { ...options, endAt: homeOf(b), otherEndAt: endA })]],
    ]
  }
  return performParts([
    ...turn(lead, follow, leadHand, leadTo, heading(0)),
    ...turn(oppositeFollow, oppositeLead, oppositeTurn(leadHand), oppositeFollowTo, heading(180)),
  ])
}

/**
 * The lead of one couple and the follow of the other meet in the middle, sidestep to his right and dance a rising step.
 * They turn their own partners and do the same to the left.
 */
const centreMeet = (couple: LeadingCouple, title: string): Promise<void> =>
  inParts(title, async (part) => {
    const cast = castFor(couple)
    const { lead, oppositeFollow, at, heading } = cast
    const { formation } = getDanceMaster().state
    const inTheMiddle = { leadTo: at(-MEETING_DISTANCE, 0), oppositeFollowTo: at(MEETING_DISTANCE, 0) }
    const atHome = {
      leadTo: positionManager.get(formation, lead.role),
      oppositeFollowTo: positionManager.get(formation, oppositeFollow.role),
    }
    await part('sidestepToTheRight', () => sidestepTogether(cast, StepDirections.RIGHT, [
      [travel([inTheMiddle.leadTo], { beats: 2, endFacing: heading(0) })],
      [travel([inTheMiddle.oppositeFollowTo], { beats: 2, endFacing: heading(180) })],
    ], 2))
    await part('risingStep', () => risingStepBy([lead, oppositeFollow]))
    await part('turnPartnerByTheLeft', () => turnPartners(cast, Turns.LEFT, inTheMiddle))
    await part('sidestepToTheLeft', () => sidestepTogether(cast, StepDirections.LEFT, [[], []], 4))
    await part('risingStep', () => risingStepBy([lead, oppositeFollow]))
    await part('turnPartnerByTheRight', () => turnPartners(cast, Turns.RIGHT, atHome))
  })

/** For two couples facing each other */
export const firstTopLeadCentreMeet = (): Promise<void> =>
  centreMeet(Couples.FIRST_TOPS, 'First Lead and Opposite Follow Meet')
export const secondTopLeadCentreMeet = (): Promise<void> =>
  centreMeet(Couples.SECOND_TOPS, 'Second Lead and Opposite Follow Meet')

declareTraits([firstTopLeadCentreMeet, secondTopLeadCentreMeet], MoveTraits.SPINS)
declareFormation([firstTopLeadCentreMeet, secondTopLeadCentreMeet], Formations.TWO_FACING_TWO)
