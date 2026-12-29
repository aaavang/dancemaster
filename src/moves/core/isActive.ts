import { Couples, Formations, Role } from '../../enums'
import { getDanceMaster } from './registry'
import type { CouplesName, Dancer, WhosActive } from '../../types'

const HOMES: Record<CouplesName, string[]> = {
  [Couples.TOPS]: ['first-top-', 'second-top-'],
  [Couples.SIDES]: ['first-side-', 'second-side-'],
  [Couples.FIRST_TOPS]: ['first-top-'],
  [Couples.SECOND_TOPS]: ['second-top-'],
  [Couples.FIRST_SIDES]: ['first-side-'],
  [Couples.SECOND_SIDES]: ['second-side-'],
  [Couples.NEXT_TOPS]: [],
  [Couples.NEXT_SIDES]: [],
}

/** Eight couples are numbered, with the lower number nearest the music or on the first side */
const HOMES_IN_RING: Record<CouplesName, string[]> = {
  [Couples.TOPS]: ['couple-1-', 'couple-2-'],
  [Couples.SIDES]: ['couple-3-', 'couple-4-'],
  [Couples.FIRST_TOPS]: ['couple-1-'],
  [Couples.SECOND_TOPS]: ['couple-2-'],
  [Couples.FIRST_SIDES]: ['couple-3-'],
  [Couples.SECOND_SIDES]: ['couple-4-'],
  [Couples.NEXT_TOPS]: ['couple-5-', 'couple-6-'],
  [Couples.NEXT_SIDES]: ['couple-7-', 'couple-8-'],
}

const homesOf = (couples: CouplesName): string[] =>
  (getDanceMaster().state.formation === Formations.EIGHT_COUPLE_RING ? HOMES_IN_RING : HOMES)[couples]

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
    case Couples.NEXT_TOPS:
    case Couples.NEXT_SIDES:
      return homesOf(whosActive).some((home) => dancer.role.startsWith(home))
    default:
      return dancer.role === whosActive
  }
}
