import { Couples, Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { orbit, step, swingAlong, travel, wait } from '../core/actions'
import { castFor, performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { TWO_COUPLES_DISTANCE } from '../core/places'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { headingBetween, oppositeTurn } from '../core/turn'
import { SIDESTEP_DISTANCE, twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Cast, LeadingCouple } from '../core/cast'
import type { Dancer, LeftOrRight, Point } from '../../types'

// Everything here is in full-size pixels, as `ahead` and `right` of the middle of the set for the leading couple

type Place = readonly [ahead: number, right: number]

/** The opposite couple's places are this far ahead, and the leading couple's own places this far behind the middle */
const HOME = TWO_COUPLES_DISTANCE

/** The leading couple stand on the near side of the first ring, and the opposite follow on the far side */
const FIRST_RING = { middle: [57 - HOME, 0], lead: [26 - HOME, -54], follow: [26 - HOME, 54], guest: [119 - HOME, 0] } as const
/** The same with the opposite lead, nearer his own place */
const SECOND_RING = { middle: [HOME - 57, 0], lead: [HOME - 88, -54], follow: [HOME - 88, 54], guest: [HOME + 5, 0] } as const

// Through between the opposite couple and around the follow, through again and around the lead
const FIGURE_OF_EIGHT: Place[] = [
  [HOME, 0], [HOME + 87, -60], [HOME + 87, -165], [HOME, -215], [HOME - 83, -160], [HOME - 75, -55],
  [HOME, 0], [HOME + 87, 60], [HOME + 87, 165], [HOME, 215], [HOME - 95, 180], [-50, 115],
]
const MAKE_WAY_DISTANCE = 45

const RING_DEGREES = 120
const PASSING_DISTANCE = 100

const pointsAt = ({ at }: Cast, places: readonly Place[]): Point[] => places.map((place) => at(...place))

/** Go somewhere and finish looking at the middle of a ring */
const joinRing = (cast: Cast, places: readonly Place[], middle: Place, beats: number): Action => {
  const points = pointsAt(cast, places)
  return travel(points, { beats, endFacing: headingBetween(points.at(-1)!, cast.at(...middle)) })
}

/** The leading couple go over to the opposite couple. The follow dances around them, and brings the other follow back. */
const figureOfEight = (cast: Cast): Promise<void> => {
  const { lead, follow, oppositeLead, oppositeFollow } = cast
  const { middle } = FIRST_RING
  return performParts([
    [lead, [
      travel(pointsAt(cast, [[30, -45]]), { beats: 4 }),
      travel(pointsAt(cast, [[-HOME, -75]]), { beats: 4, keepFacing: true }),
      wait(6),
      joinRing(cast, [FIRST_RING.lead], middle, 2),
    ]],
    [follow, [
      travel(pointsAt(cast, [[30, 45]]), { beats: 4 }),
      joinRing(cast, [...FIGURE_OF_EIGHT, FIRST_RING.follow], middle, 12),
    ]],
    [oppositeFollow, [
      step(StepDirections.RIGHT, MAKE_WAY_DISTANCE, { beats: 2 }),
      wait(9.5),
      joinRing(cast, [[60, -70], FIRST_RING.guest], middle, 4.5),
    ]],
    [oppositeLead, [
      step(StepDirections.LEFT, MAKE_WAY_DISTANCE, { beats: 2 }),
      wait(12),
      step(StepDirections.RIGHT, MAKE_WAY_DISTANCE, { beats: 2 }),
    ]],
  ])
}

/** Three dancers go one way around in a ring and back, and the one left out does the same alone */
const ringOfThree = (inRing: Dancer[], leftOut: Dancer, middle: Point, firstWay: LeftOrRight): Promise<void> => {
  // Facing in, anticlockwise is to your right
  const ring = [
    orbit(middle, oppositeTurn(firstWay), RING_DEGREES, { beats: 4 }),
    ...twoThreesSteps(firstWay),
    orbit(middle, firstWay, RING_DEGREES, { beats: 4 }),
  ]
  return performParts([
    ...inRing.map((dancer): [Dancer, Action[]] => [dancer, ring]),
    [leftOut, [
      step(firstWay, SIDESTEP_DISTANCE, { beats: 4 }),
      ...twoThreesSteps(firstWay),
      step(oppositeTurn(firstWay), SIDESTEP_DISTANCE, { beats: 4 }),
    ]],
  ])
}

/** The opposite follow goes under the leading couple's arch, and they go on to make a ring with her partner */
const passFollowUnderArch = (cast: Cast): Promise<void> => {
  const { lead, follow, oppositeLead, oppositeFollow, heading } = cast
  const { middle } = SECOND_RING
  return performParts([
    [lead, [joinRing(cast, [[-70, -105], SECOND_RING.lead], middle, 4)]],
    [follow, [joinRing(cast, [[-70, 105], SECOND_RING.follow], middle, 4)]],
    [oppositeFollow, [travel(pointsAt(cast, [[55 - HOME, 5], [10 - HOME, 35], [-HOME, 75]]), { beats: 4, endFacing: heading(0) })]],
    [oppositeLead, [joinRing(cast, [SECOND_RING.guest], middle, 4)]],
  ])
}

/** The opposite lead goes under the arch to his partner, which leaves the couples in each other's places */
const passLeadUnderArch = (cast: Cast): Promise<void> => {
  const { lead, follow, oppositeLead, heading } = cast
  return performParts([
    [lead, [travel(pointsAt(cast, [[HOME - 80, -112], [HOME, -75]]), { beats: 4, endFacing: heading(90) })]],
    [follow, [travel(pointsAt(cast, [[HOME - 80, 112], [HOME, 75]]), { beats: 4, endFacing: heading(-90) })]],
    [oppositeLead, [
      // Once the arch is wide enough
      wait(0.5),
      travel(pointsAt(cast, [[60, 0], [95 - HOME, -20], [-HOME, -75]]), { beats: 3.5, endFacing: heading(90) }),
    ]],
  ])
}

/** The couples swing half way around each other, anticlockwise, to their own places */
const swingHome = (cast: Cast): Promise<void> => {
  const { formation } = getDanceMaster().state
  const swing = (dancer: Dancer, sign: number): [Dancer, Action[]] => {
    const home = positionManager.get(formation, dancer.role)
    const middleAt = (progress: number) => {
      const angle = Math.PI * progress
      return cast.at(sign * HOME * Math.cos(angle), -sign * PASSING_DISTANCE * Math.sin(angle))
    }
    return [dancer, [swingAlong(middleAt, Turns.RIGHT, { beats: 16, fullTurns: 3, endAt: home, endFacing: home.rotation })]]
  }
  return performParts([
    swing(cast.lead, 1),
    swing(cast.follow, 1),
    swing(cast.oppositeLead, -1),
    swing(cast.oppositeFollow, -1),
  ])
}

/**
 * The follow of the leading couple dances a figure of eight around the opposite couple. She and her partner make a ring
 * with the opposite follow, pass her under their arch, and do the same with the opposite lead. Then the couples swing
 * around each other to their places.
 */
const ringsOfThree = (couple: LeadingCouple, title: string): Promise<void> =>
  inParts(title, async (part) => {
    const cast = castFor(couple)
    const { lead, follow, oppositeLead, oppositeFollow, at } = cast
    await part('figureOfEight', () => figureOfEight(cast))
    await part('ringOfThreeToTheRight', () =>
      ringOfThree([lead, follow, oppositeFollow], oppositeLead, at(...FIRST_RING.middle), StepDirections.RIGHT))
    await part('passFollowUnderArch', () => passFollowUnderArch(cast))
    await part('ringOfThreeToTheLeft', () =>
      ringOfThree([lead, follow, oppositeLead], oppositeFollow, at(...SECOND_RING.middle), StepDirections.LEFT))
    await part('passLeadUnderArch', () => passLeadUnderArch(cast))
    await part('swingHome', () => swingHome(cast))
  })

/** For two couples facing each other */
export const firstTopsRingsOfThree = (): Promise<void> =>
  ringsOfThree(Couples.FIRST_TOPS, 'First Couple Figure of Eight and Rings of Three')
export const secondTopsRingsOfThree = (): Promise<void> =>
  ringsOfThree(Couples.SECOND_TOPS, 'Second Couple Figure of Eight and Rings of Three')

declareTraits([firstTopsRingsOfThree, secondTopsRingsOfThree], MoveTraits.SPINS)
declareFormation([firstTopsRingsOfThree, secondTopsRingsOfThree], Formations.TWO_FACING_TWO)
