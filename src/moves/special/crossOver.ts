import { EndFacing, Role, Turns } from '../../enums'
import { face, turn, walkTo } from '../core/actions'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { spotOf } from '../core/spots'
import { oppositeTurn } from '../core/turn'
import type { DanceMasterInstance, RoleName } from '../../types'

/**
 * Two dancers swap places diagonally, passing face to face. From the right-hand place you lead with your left
 * shoulder, and from the left-hand place with your right.
 */
export const crossOver = async (
  danceMaster: DanceMasterInstance,
  whosActive: RoleName,
): Promise<void> => {
  const { formation, dancers } = danceMaster.state
  const title = whosActive === Role.FOLLOW ? 'Follows Cross Over' : 'Leads Cross Over'

  // Only makes sense when there are exactly two dancers to swap
  const active = Object.values(dancers).filter((dancer) => isActive(dancer, whosActive))
  if (active.length !== 2) return

  await perform(
    danceMaster,
    (dancer) => {
      const other = active.find((d) => d !== dancer)!
      // The lead's place is on the left of the couple
      const leadingShoulder = danceMaster.isLead(spotOf(dancer)) ? Turns.RIGHT : Turns.LEFT
      return [
        // Turning away from a shoulder points it at the other dancer
        turn(oppositeTurn(leadingShoulder), 45, { beats: 1 }),
        walkTo(positionManager.get(formation, spotOf(other)), { beats: 2, veer: leadingShoulder, bulge: 0.06 }),
        face(EndFacing.CENTER, { beats: 1 }),
      ]
    },
    { title, whosActive },
  )
}

export const followsCrossOver = (danceMaster: DanceMasterInstance): Promise<void> =>
  crossOver(danceMaster, Role.FOLLOW)
export const leadsCrossOver = (danceMaster: DanceMasterInstance): Promise<void> =>
  crossOver(danceMaster, Role.LEAD)
