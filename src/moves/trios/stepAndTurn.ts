import { Formations, MoveTraits, Turns } from '../../enums'
import { face, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { headingBetween } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import { risingStepHops } from '../theatrical/risingStep'
import { bothTrios } from './trio'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight } from '../../types'

/** The middle dancers face the one on this side for two rising steps, and turn them once into place */
const stepAndTurn = (side: LeftOrRight): Promise<void> =>
  inParts(`Step and Turn on the ${side}`, async (part) => {
    const pairs = bothTrios().map(({ left, center, right }): [Dancer, Dancer] => [
      center,
      side === Turns.RIGHT ? right : left,
    ])
    const each = (actions: (dancer: Dancer, other: Dancer) => Action[]): [Dancer, Action[]][] =>
      pairs.flatMap(([a, b]) => [[a, actions(a, b)], [b, actions(b, a)]])

    await part('faceEachOther', () =>
      performParts(each((dancer, other) => [face(headingBetween(placeOf(dancer), placeOf(other)), { beats: 1 })])))
    for (const beats of [3, 4]) {
      await part('risingStep', () =>
        perform([wait(beats)], { title: '', alongside: pairs.flat().map((dancer) => risingStepHops(dancer, beats)) }))
    }
    await part('turnEachOther', () => performParts(each((dancer, other) => [
      turnWith(dancer, other, side, {
        beats: 8,
        degrees: 360,
        endAt: placeOf(dancer),
        otherEndAt: placeOf(other),
        endFacing: placeOf(dancer).rotation,
      }),
    ])))
  })

export const stepAndTurnOnTheRight = () => stepAndTurn(Turns.RIGHT)
export const stepAndTurnOnTheLeft = () => stepAndTurn(Turns.LEFT)

declareTraits([stepAndTurnOnTheRight, stepAndTurnOnTheLeft], MoveTraits.SPINS)
declareFormation([stepAndTurnOnTheRight, stepAndTurnOnTheLeft], Formations.THREE_FACING_THREE)
