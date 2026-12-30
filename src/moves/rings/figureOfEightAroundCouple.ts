import { Formations, MoveTraits, Turns } from '../../enums'
import { travel, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { circleInRing, coupleAt, drift, placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { headingBetween } from '../core/turn'
import { makeRoom } from '../house/makeRoom'
import { turnWith } from '../partner/turnWith'
import { twoThreesSteps } from '../steps/shared'
import { viewOf } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

// In full-size pixels. The couple who are danced around stand this far to the sides of the line between them.
const LOOP_RADIUS = 88
const RING_RADIUS = 76
const RING_OUT = 125
const FOLLOWING_BEATS = 2
const NUM_BEATS = 16
const HOME_BEATS = 3.5

/**
 * One couple go between another, first her and then him. She dances around the other follow and then the lead, and he
 * around the lead and then the follow. They finish on the inside in a ring of four, go around to the left, and go
 * back to turn each other in their places.
 */
const figureOfEightAroundCouple = (visitors: number, hosts: number): Promise<void> =>
  inParts('Figure of Eight', async (part) => {
    const [visiting, standing] = [coupleAt(visitors), coupleAt(hosts)]
    const { at, out, side } = viewOf(standing)
    const ring = { middle: at(RING_OUT, 0), radius: RING_RADIUS }
    const corner = RING_RADIUS * Math.SQRT1_2

    /** Around one of them and then the other, starting on the side given by `first` */
    const eight = (first: 1 | -1) => {
      const around = (sign: 1 | -1, eighths: number[]) => eighths.map((eighth) => {
        const angle = (eighth * Math.PI) / 4
        return at(out + LOOP_RADIUS * Math.sin(angle), sign * LOOP_RADIUS * (1 - Math.cos(angle)))
      })
      return [
        at(out, 0),
        ...around(first, [1, 2, 3, 4, 5, 6, 7, 8]),
        ...around(first === 1 ? -1 : 1, [1, 2, 3, 4, 5, 6]),
      ]
    }
    const visit = (dancer: Dancer, first: 1 | -1, delay: number): [Dancer, Action[]] => {
      const end = at(RING_OUT - corner, -first * corner)
      // Come in from the middle of the set, clear of whoever is standing on that side
      const dance = travel([at(40, first === 1 ? 5 : 20), ...eight(first), end], {
        beats: NUM_BEATS - FOLLOWING_BEATS,
        endFacing: headingBetween(end, ring.middle),
      })
      return [dancer, delay > 0 ? [wait(delay), dance] : [dance]]
    }
    const stand = (dancer: Dancer, sign: 1 | -1, untilBeat: number): [Dancer, Action[]] => {
      const { rotation } = placeOf(dancer)
      const place = at(RING_OUT + corner, sign * corner)
      return [dancer, [
        drift([at(out, sign * Math.max(side, LOOP_RADIUS))], rotation, 1),
        wait(untilBeat - 1),
        drift([place], headingBetween(place, ring.middle), 1.5),
      ]]
    }
    await part('figureOfEight', () => performParts([
      visit(visiting.follow, 1, 0),
      visit(visiting.lead, -1, FOLLOWING_BEATS),
      // They go into the ring as soon as the one around them has passed
      stand(standing.follow, 1, 14.5),
      stand(standing.lead, -1, 12.7),
    ], { others: () => makeRoom(NUM_BEATS) }))

    const four = [visiting.lead, visiting.follow, standing.lead, standing.follow]
    const aroundToTheLeft = [circleInRing(ring, Turns.RIGHT, 360, 4), ...twoThreesSteps(Turns.LEFT)]
    await part('ringOfFour', () => performParts(four.map((dancer) => [dancer, aroundToTheLeft])))

    // Go home before turning each other, as there isn't room for both couples to swing near the ring
    await part('goHome', () =>
      performParts(four.map((dancer) => [dancer, [drift([placeOf(dancer)], placeOf(dancer).rotation, HOME_BEATS)]])))
    const turnAtHome = (dancer: Dancer, partner: Dancer): [Dancer, Action[]] => [dancer, [
      turnWith(dancer, partner, Turns.RIGHT, {
        beats: 8 - HOME_BEATS,
        degrees: 360,
        endAt: placeOf(dancer),
        otherEndAt: placeOf(partner),
        endFacing: placeOf(dancer).rotation,
      }),
    ]]
    await part('turnPartner', () =>
      performParts([visiting, standing].flatMap(({ lead, follow }) => [turnAtHome(lead, follow), turnAtHome(follow, lead)])))
  })

export const firstCoupleFigureOfEight = (): Promise<void> => figureOfEightAroundCouple(1, 2)
export const secondCoupleFigureOfEight = (): Promise<void> => figureOfEightAroundCouple(2, 3)
export const thirdCoupleFigureOfEight = (): Promise<void> => figureOfEightAroundCouple(3, 1)

const figures = [firstCoupleFigureOfEight, secondCoupleFigureOfEight, thirdCoupleFigureOfEight]
declareTraits(figures, MoveTraits.SPINS)
declareFormation(figures, Formations.THREE_COUPLE_RING)
