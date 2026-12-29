import { EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation, declareTraits } from '../core/defineMove'
import { turnByHand } from '../partner/turnByHand'
import { twoThreesToTheRight } from '../steps/twoThrees'
import { leadsPassOnToTheLeft, leadsPassOnToTheRight } from './leadsPassOn'
import { sideLeadsCrossOver, topLeadsCrossOver } from './crossOver'
import type { LeftOrRight } from '../../types'

/** The top leads change places, and then the side leads */
const leadsSkipAcross = async (): Promise<void> => {
  await topLeadsCrossOver()
  await twoThreesToTheRight()
  await sideLeadsCrossOver()
  await twoThreesToTheRight()
}

const turnWhoeverIsThere = (hand: LeftOrRight): Promise<void> =>
  turnByHand(Relationships.PARTNER, hand, { title: '', halves: 2, beats: 6, endFacing: EndFacing.CENTER })

/**
 * The leads change places across the set, turn the follow there by the right, and pass on to turn the next one by the
 * left. Then they go across again, turn the follow there by the left, and pass on to turn their own partner at home.
 */
export const skipAcross = (): Promise<void> =>
  headerManager.keepTitle('Skip Across', async () => {
    await leadsSkipAcross()
    await turnWhoeverIsThere(Turns.RIGHT)
    await leadsPassOnToTheRight()
    await turnWhoeverIsThere(Turns.LEFT)

    await leadsSkipAcross()
    await turnWhoeverIsThere(Turns.LEFT)
    await leadsPassOnToTheLeft()
    await turnWhoeverIsThere(Turns.RIGHT)
  })

declareTraits([skipAcross], MoveTraits.SPINS)

declareFormation([skipAcross], Formations.EIGHT_HAND_SQUARE)
