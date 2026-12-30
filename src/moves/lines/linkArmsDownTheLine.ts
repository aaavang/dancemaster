import { Formations, MoveTraits, Turns } from '../../enums'
import { swingAlong, travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, floorPoint, placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { HOLDING_HANDS_DISTANCE, lineSpacing } from '../core/places'
import { headingBetween } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight, Point } from '../../types'

const NUM_COUPLES = 5
const BEATS_PER_TURN = 4
const [SWING_HOME_BEATS, FALL_BACK_BEATS] = [14, 2]
const TURNS_ON_THE_WAY_HOME = 4
// Half way around the next one, he and she face each other again. In the middle of the set that is also the way to the
// centre, which dancers would otherwise turn all the way around for.
const FACING_PARTNER_AFTER = 225

/**
 * The first couple link right arms, and then left arms with the second couple, he with her and she with him. They go
 * on like that all the way down the lines, back to each other each time, and swing up the centre to their places.
 */
export const linkArmsDownTheLine = (): Promise<void> =>
  inParts('Link Arms Down the Line', async (part) => {
    const { lead, follow } = coupleAt(1)
    const placeX = (number: number) => (number - 1 - (NUM_COUPLES - 1) / 2) * lineSpacing(NUM_COUPLES)

    /** Two dancers turn each other, finish at two points and look at whoever they turn next, if there is someone */
    const turnTo = (
      a: Dancer,
      b: Dancer,
      arm: LeftOrRight,
      degrees: number,
      [endA, endB]: [Point, Point],
      [nextA, nextB]: [Point, Point?],
    ): [Dancer, Action[]][] => {
      const facing = (from: Point, to?: Point) => (to ? headingBetween(from, to) : undefined)
      const options = { beats: BEATS_PER_TURN, degrees }
      const lookOnwardsAfter = arm === Turns.LEFT ? FACING_PARTNER_AFTER : undefined
      return [
        [a, [turnWith(a, b, arm, { ...options, endAt: endA, otherEndAt: endB, endFacing: facing(endA, nextA), lookOnwardsAfter })]],
        [b, [turnWith(b, a, arm, { ...options, endAt: endB, otherEndAt: endA, endFacing: facing(endB, nextB) })]],
      ]
    }

    for (let number = 2; number <= NUM_COUPLES; number++) {
      // He finishes near the follows' line, which is the top one on screen, and she near the leads'
      const nearFollows = floorPoint(placeX(number), -HOLDING_HANDS_DISTANCE)
      const nearLeads = floorPoint(placeX(number), HOLDING_HANDS_DISTANCE)
      const degrees = number === 2 ? 180 : 360
      const next = coupleAt(number)
      const [nextFollow, nextLead] = [placeOf(next.follow), placeOf(next.lead)]
      await part('turnPartnerByTheRight', () => performParts(
        turnTo(lead, follow, Turns.RIGHT, degrees, [nearFollows, nearLeads], [nextFollow, nextLead]),
      ))
      await part('turnNextCoupleByTheLeft', () => performParts([
        ...turnTo(lead, next.follow, Turns.LEFT, 360, [nearFollows, nextFollow], [nearLeads]),
        ...turnTo(follow, next.lead, Turns.LEFT, 360, [nearLeads, nextLead], [nearFollows]),
      ]))
    }

    const swingHome = (dancer: Dancer, side: 1 | -1): [Dancer, Action[]] => {
      const home = placeOf(dancer)
      return [dancer, [
        swingAlong(
          (progress) => floorPoint(placeX(NUM_COUPLES) + (placeX(1) - placeX(NUM_COUPLES)) * progress, 0),
          Turns.RIGHT,
          {
            beats: SWING_HOME_BEATS,
            fullTurns: TURNS_ON_THE_WAY_HOME,
            endAt: floorPoint(placeX(1), side * HOLDING_HANDS_DISTANCE),
            endFacing: home.rotation,
          },
        ),
        travel([home], { beats: FALL_BACK_BEATS, keepFacing: true }),
      ]]
    }
    await part('swingHome', () => performParts([swingHome(lead, 1), swingHome(follow, -1)]))
  })

declareTraits([linkArmsDownTheLine], MoveTraits.SPINS)
declareFormation([linkArmsDownTheLine], Formations.FIVE_COUPLE_LINES)
