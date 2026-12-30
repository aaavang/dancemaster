import { Formations, MoveTraits, Turns } from '../../enums'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { headingBetween } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import { bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

/** The middle dancers turn the one on their right, the one on their left and the one on their right again */
export const centersTurnPartners = (): Promise<void> =>
  inParts('Turn Both Partners', async (part) => {
    const turns = [
      { hand: Turns.RIGHT, beats: 6 },
      { hand: Turns.LEFT, beats: 5 },
      { hand: Turns.RIGHT, beats: 5 },
    ]
    for (const [i, { hand, beats }] of turns.entries()) {
      const name = hand === Turns.RIGHT ? 'turnByTheRight' : 'turnByTheLeft'
      await part(name, () => performParts(bothTrios().flatMap(({ left, center, right }): [Dancer, Action[]][] => {
        const [partner, next] = hand === Turns.RIGHT ? [right, left] : [left, right]
        const [home, partnersHome] = [placeOf(center), placeOf(partner)]
        const isLast = i === turns.length - 1
        const options = { beats, degrees: 360 }
        return [
          [center, [turnWith(center, partner, hand, {
            ...options,
            endAt: home,
            otherEndAt: partnersHome,
            endFacing: isLast ? home.rotation : headingBetween(home, placeOf(next)),
          })]],
          [partner, [turnWith(partner, center, hand, {
            ...options,
            endAt: partnersHome,
            otherEndAt: home,
            endFacing: partnersHome.rotation,
          })]],
        ]
      })))
    }
  })

declareTraits([centersTurnPartners], MoveTraits.SPINS)
declareFormation([centersTurnPartners], Formations.THREE_FACING_THREE)
