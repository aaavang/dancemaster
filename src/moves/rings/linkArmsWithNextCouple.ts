import { Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { headerManager } from '../../header'
import { orbit, travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import { forwardOffset, headingBetween } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import { middleOf, pairsOfCouples } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Couple } from './couplesInRing'
import type { Dancer, Point } from '../../types'

type Parts = [Dancer, Action[]][]

/** The floor as seen from the middle of the set, looking out at two couples. */
const viewOfPair = (a: Couple, b: Couple) => {
  const { setCenter, scaleFactor } = positionManager
  const [middleA, middleB] = [middleOf(a), middleOf(b)]
  const outward = headingBetween(setCenter, { x: (middleA.x + middleB.x) / 2, y: (middleA.y + middleB.y) / 2 })
  /** In full-size pixels from the middle of the set: out towards the couples, and from the first one to the second */
  return (out: number, toSecond: number): Point => {
    const [ahead, across] = [forwardOffset(outward, out * scaleFactor), forwardOffset(outward - 90, toSecond * scaleFactor)]
    return { x: setCenter.x + ahead.x + across.x, y: setCenter.y + ahead.y + across.y }
  }
}

/**
 * The leads of every two couples link right arms with each other, left arms with the other's partner, and right arms
 * with their own.
 */
export const linkArmsWithNextCouple = (): Promise<void> =>
  headerManager.keepTitle('Link Arms', async () => {
    const pairs = pairsOfCouples(StepDirections.RIGHT).map(([a, b]) => ({ a, b, at: viewOfPair(a, b) }))

    await performParts(pairs.flatMap(({ a, b, at }): Parts => {
      const middle = at(148, 0)
      const part = (meeting: Point, end: Point): Action[] => [
        travel([meeting], { beats: 2, endFacing: headingBetween(meeting, middle) }),
        // They finish on the other side, in front of each other's partner
        orbit(middle, Turns.RIGHT, 540, { beats: 5, endAt: end }),
      ]
      return [[a.lead, part(at(148, -42), at(150, 56))], [b.lead, part(at(148, 42), at(166, -60))]]
    }))

    await performParts(pairs.flatMap(({ a, b, at }): Parts =>
      ([[a.lead, b.follow, at(154, 112)], [b.lead, a.follow, at(182, -84)]] as const).flatMap(
        ([lead, follow, leadEnd]): Parts => {
          const home = placeOf(follow)
          return [
            [lead, [turnWith(lead, follow, Turns.LEFT, { beats: 3.5, degrees: 360, endAt: leadEnd, otherEndAt: home })]],
            [follow, [turnWith(follow, lead, Turns.LEFT, { beats: 3.5, degrees: 360, endAt: home, otherEndAt: leadEnd })]],
          ]
        },
      ),
    ))

    // The leads pass right shoulders on the way back
    await performParts(pairs.flatMap(({ a, b, at }): Parts => {
      const goBack = (via: Point, end: Point, follow: Dancer): Action[] =>
        [travel([via, end], { beats: 1.5, endFacing: headingBetween(end, placeOf(follow)) })]
      return [
        [a.lead, goBack(at(212, 40), at(200, -10), a.follow)],
        [b.lead, goBack(at(130, 0), at(160, 80), b.follow)],
      ]
    }))

    await performParts(pairs.flatMap(({ a, b }) => [a, b]).flatMap(({ lead, follow }): Parts =>
      ([[lead, follow], [follow, lead]] as const).map(([dancer, partner]) => [dancer, [
        turnWith(dancer, partner, Turns.RIGHT, {
          beats: 4,
          degrees: 270,
          endAt: placeOf(dancer),
          otherEndAt: placeOf(partner),
          endFacing: placeOf(dancer).rotation,
        }),
      ]]),
    ))
  })

declareTraits([linkArmsWithNextCouple], MoveTraits.SPINS)
declareFormation([linkArmsWithNextCouple], Formations.EIGHT_COUPLE_RING)
