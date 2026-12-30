import { Directions, EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { getDanceMaster } from '../core/registry'
import { headingToSpot, spotAfterQuarters, spotOf } from '../core/spots'
import { turnByHand } from '../partner/turnByHand'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { leadsPassOnToTheLeft, leadsPassOnToTheRight } from './leadsPassOn'
import { sideLeadsCrossOver, topLeadsCrossOver } from './crossOver'
import type { TurnByHandOptions } from '../partner/turnByHand'
import type { Dancer, Direction, LeftOrRight } from '../../types'

/** The top leads change places, and then the side leads */
const leadsSkipAcross = (): Promise<void> => inParts('', async (part) => {
  await part(topLeadsCrossOver)
  await part(twoThreesToTheRight)
  await part(sideLeadsCrossOver)
  await part(twoThreesToTheRight)
})

/** Before the leads pass on: they look at the follow they go to, and the follows at the lead who is coming to them */
const facingWhoIsNext = (direction: Direction) => (dancer: Dancer): number => {
  const danceMaster = getDanceMaster()
  const back = direction === Directions.RIGHT ? Directions.LEFT : Directions.RIGHT
  const couple = spotAfterQuarters(dancer, danceMaster.isLead(dancer.role) ? direction : back, 1)
  return headingToSpot(spotOf(dancer), danceMaster.getPositionNameFromRelationship(couple, Relationships.PARTNER))
}

const turnWhoeverIsThere = (hand: LeftOrRight, endFacing: TurnByHandOptions['endFacing'] = EndFacing.CENTER): Promise<void> =>
  turnByHand(Relationships.PARTNER, hand, { title: '', halves: 2, beats: 6, endFacing })

/**
 * The leads change places across the set, turn the follow there by the right, and pass on to turn the next one by the
 * left. Then they go across again, turn the follow there by the left, and pass on to turn their own partner at home.
 */
export const skipAcross = (): Promise<void> =>
  inParts('Skip Across', async (part) => {
    await part(leadsSkipAcross)
    await part('turnByTheRight', () => turnWhoeverIsThere(Turns.RIGHT, facingWhoIsNext(Directions.RIGHT)))
    await part(leadsPassOnToTheRight)
    await part('turnByTheLeft', () => turnWhoeverIsThere(Turns.LEFT))

    await part(leadsSkipAcross)
    await part('turnByTheLeft', () => turnWhoeverIsThere(Turns.LEFT, facingWhoIsNext(Directions.LEFT)))
    await part(leadsPassOnToTheLeft)
    await part('turnPartnerIntoPlace', () => turnWhoeverIsThere(Turns.RIGHT))
  })

declareTraits([skipAcross], MoveTraits.SPINS)

declareFormation([skipAcross], Formations.EIGHT_HAND_SQUARE)
