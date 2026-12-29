import { EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation, declareTraits } from '../core/defineMove'
import { turnByHand } from '../partner/turnByHand'
import { leadsCrossByTheRight } from './leadsCross'
import { leadsPassOnToTheLeft, leadsPassOnToTheRight } from './leadsPassOn'
import type { LeftOrRight } from '../../types'

const turnWhoeverIsThere = (hand: LeftOrRight): Promise<void> =>
  turnByHand(Relationships.PARTNER, hand, { title: '', halves: 2, beats: 4, endFacing: EndFacing.CENTER })

/**
 * All four leads cross to the opposite follow and turn her by the left, then pass on to turn the follow on the right of
 * their own place by the right. They cross and turn the opposite follow again, and pass on to their own partner.
 */
export const skipAcrossTogether = (): Promise<void> =>
  headerManager.keepTitle('Skip Across', async () => {
    await leadsCrossByTheRight()
    await turnWhoeverIsThere(Turns.LEFT)
    await leadsPassOnToTheLeft()
    await turnWhoeverIsThere(Turns.RIGHT)
    await leadsCrossByTheRight()
    await turnWhoeverIsThere(Turns.LEFT)
    await leadsPassOnToTheRight()
    await turnWhoeverIsThere(Turns.RIGHT)
  })

declareTraits([skipAcrossTogether], MoveTraits.SPINS)

declareFormation([skipAcrossTogether], Formations.EIGHT_HAND_SQUARE)
