import { walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import { oppositeTurn } from '../core/turn'
import type { Relationships } from '../../enums'
import type { LeftOrRight } from '../../types'

/** Swap places with your partner or corner without turning. By the RIGHT, you pass right shoulders. */
export const pullBy = (
  other: typeof Relationships.PARTNER | typeof Relationships.CORNER,
  shoulder: LeftOrRight,
  { title, beats }: { title: string; beats: number },
): Promise<void> => {
  const { formation, dancers } = getDanceMaster().state
  return perform(
    (dancer) => {
      const spot = relatedSpot(dancer, other)
      const isAnyoneThere = Object.values(dancers).some((d) => spotOf(d) === spot)
      return isAnyoneThere ? [walkTo(positionManager.get(formation, spot), { beats, veer: oppositeTurn(shoulder) })] : []
    },
    { title },
  )
}
