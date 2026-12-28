import { Role } from '../../enums'
import type { Dancer, RoleName } from '../../types'

/** Whether a dancer takes part in a move for leads, follows or everyone. A lead is a lead wherever they stand. */
export function isActive(dancer: Dancer, whosActive: RoleName): boolean {
  switch (whosActive) {
    case Role.ALL:
      return true
    case Role.LEAD:
      return dancer.role.endsWith('-lead')
    case Role.FOLLOW:
      return dancer.role.endsWith('-follow')
    default:
      throw new Error(`invalid role ${whosActive}`)
  }
}
