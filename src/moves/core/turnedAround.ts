import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import { spotOf } from './spots'
import { shortestTurn } from './turn'
import type { Dancer } from '../../types'

/**
 * Note whether a dancer now looks out from the set, after turning on the spot. Moves in the inner circle need to know,
 * because left and right are the other way around for them.
 */
export function updateTurnedAround(dancer: Dancer): void {
  const { rotation } = positionManager.get(getDanceMaster().state.formation, spotOf(dancer))
  dancer.turnedAround = shortestTurn(rotation, dancer.arrowAngle).degrees > 135
}
