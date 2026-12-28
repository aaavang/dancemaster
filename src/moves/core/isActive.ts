import { Couples, Role } from '../../enums'
import type { CouplesName, Dancer, WhosActive } from '../../types'

const HOMES: Record<CouplesName, string[]> = {
  [Couples.TOPS]: ['first-top-', 'second-top-'],
  [Couples.SIDES]: ['first-side-', 'second-side-'],
  [Couples.FIRST_TOPS]: ['first-top-'],
  [Couples.SECOND_TOPS]: ['second-top-'],
  [Couples.FIRST_SIDES]: ['first-side-'],
  [Couples.SECOND_SIDES]: ['second-side-'],
}

/**
 * Whether a dancer takes part in a move for some of the dancers, such as the leads, the top couples or just one
 * dancer. It goes by who they are, not where they stand: a lead is a lead everywhere.
 */
export function isActive(dancer: Dancer, whosActive: WhosActive): boolean {
  if (typeof whosActive !== 'string') return whosActive.every((who) => isActive(dancer, who))
  switch (whosActive) {
    case Role.ALL:
      return true
    case Role.LEAD:
      return dancer.role.endsWith('-lead')
    case Role.FOLLOW:
      return dancer.role.endsWith('-follow')
    case Role.LEFT:
    case Role.RIGHT:
    case Role.CENTER:
      throw new Error(`invalid role ${whosActive}`)
    case Couples.TOPS:
    case Couples.SIDES:
    case Couples.FIRST_TOPS:
    case Couples.SECOND_TOPS:
    case Couples.FIRST_SIDES:
    case Couples.SECOND_SIDES:
      return HOMES[whosActive].some((home) => dancer.role.startsWith(home))
    default:
      return dancer.role === whosActive
  }
}
