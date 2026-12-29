import { Couples, EndFacing, Formations, Role, Turns } from '../../enums'
import { face, turn, walkTo } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { WITH_SIDES, WITH_TOPS } from '../core/formationSets'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import { oppositeTurn } from '../core/turn'
import type { WhosActive } from '../../types'

/**
 * Two dancers swap places diagonally, passing face to face. From the right-hand place you lead with your left
 * shoulder, and from the left-hand place with your right.
 */
export const crossOver = async (whosActive: WhosActive, title: string, bulge = 0.06): Promise<void> => {
  const danceMaster = getDanceMaster()
  const { formation, dancers } = danceMaster.state

  // Only makes sense when there are exactly two dancers to swap
  const active = Object.values(dancers).filter((dancer) => isActive(dancer, whosActive))
  if (active.length !== 2) return

  await perform(
    (dancer) => {
      const other = active.find((d) => d !== dancer)!
      // The lead's place is on the left of the couple
      const leadingShoulder = danceMaster.isLead(spotOf(dancer)) ? Turns.RIGHT : Turns.LEFT
      return [
        // Turning away from a shoulder points it at the other dancer
        turn(oppositeTurn(leadingShoulder), 45, { beats: 1 }),
        walkTo(positionManager.get(formation, spotOf(other)), { beats: 2, veer: leadingShoulder, bulge }),
        face(EndFacing.CENTER, { beats: 1 }),
      ]
    },
    { title, whosActive },
  )
}

// Enough for the leads to clear each other in the middle of a square
const SQUARE_BULGE = 0.11

export const followsCrossOver = (): Promise<void> => crossOver(Role.FOLLOW, 'Follows Cross Over')
export const leadsCrossOver = (): Promise<void> => crossOver(Role.LEAD, 'Leads Cross Over')
export const topLeadsCrossOver = (): Promise<void> =>
  crossOver([Couples.TOPS, Role.LEAD], 'Top Leads Cross Over', SQUARE_BULGE)
export const sideLeadsCrossOver = (): Promise<void> =>
  crossOver([Couples.SIDES, Role.LEAD], 'Side Leads Cross Over', SQUARE_BULGE)

declareFormation([topLeadsCrossOver], ...WITH_TOPS)
declareFormation([sideLeadsCrossOver], ...WITH_SIDES)
declareFormation([followsCrossOver, leadsCrossOver], Formations.TWO_FACING_TWO)
