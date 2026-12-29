import { Formations, MoveTraits, Turns } from '../../enums'
import { starAndBack } from '../circle/star'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { bothTrios } from './trio'
import type { LeftOrRight } from '../../types'

const [RADIUS_OF_SIX, RADIUS_OF_TWO] = [95, 41]

const allHandsAcross = (firstHand: LeftOrRight, title: string): Promise<void> => {
  const everyone = Object.values(getDanceMaster().state.dancers)
  return performParts(
    starAndBack(everyone, { middle: positionManager.setCenter, radius: RADIUS_OF_SIX }, firstHand),
    { title },
  )
}

/** Both trios give one hand across in the centre, and go back with the other */
export const triosRightHandsAcross = () => allHandsAcross(Turns.RIGHT, 'Right Hands Across')
export const triosLeftHandsAcross = () => allHandsAcross(Turns.LEFT, 'Left Hands Across')

/** The middle dancers link right arms in the centre, and then left arms on the way back */
export const centersLinkArms = (): Promise<void> =>
  performParts(
    starAndBack(
      bothTrios().map((trio) => trio.center),
      { middle: positionManager.setCenter, radius: RADIUS_OF_TWO },
      Turns.RIGHT,
    ),
    { title: 'Link Arms in the Centre' },
  )


const moves = [triosRightHandsAcross, triosLeftHandsAcross, centersLinkArms]
declareTraits(moves, MoveTraits.SPINS)
declareFormation(moves, Formations.THREE_FACING_THREE)
