import { walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import { oppositeTurn } from '../core/turn'
import { placesWith } from '../core/whereabouts'
import type { Relationships } from '../../enums'
import type { LeftOrRight } from '../../types'

/** Swap places with your partner or corner without turning. By the RIGHT, you pass right shoulders. */
export const pullBy = (
  other: typeof Relationships.PARTNER | typeof Relationships.CORNER,
  shoulder: LeftOrRight,
  { title, beats }: { title: string; beats: number },
): Promise<void> => {
  const { dancers } = getDanceMaster().state
  return perform(
    (dancer) => {
      const spot = relatedSpot(dancer, other)
      const isAnyoneThere = Object.values(dancers).some((d) => spotOf(d) === spot)
      return isAnyoneThere ? [walkTo(placesWith(dancer, other).others, { beats, veer: oppositeTurn(shoulder) })] : []
    },
    { title, endsOn: (dancer) => relatedSpot(dancer, other) },
  )
}
