import { Couples, Formations, MoveTraits, Pivots, StepDirections, Turns } from '../../enums'
import { face, orbit, together, travel, turn, wait } from '../core/actions'
import { castFor, performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { inParts } from '../core/parts'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { homeDistance } from '../core/spots'
import { headingBetween } from '../core/turn'
import { makeRoom } from '../house/makeRoom'
import { turnWith } from '../partner/turnWith'
import { twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Cast, LeadingCouple } from '../core/cast'
import type { Dancer, LeftOrRight, Point } from '../../types'

// Everything here is in full-size pixels, as `ahead` and `right` of the middle of the set for the leading couple

type Place = readonly [ahead: number, right: number]

/** How far from the lead the follows are when they pass, and when they stretch out an arch for the other one */
const PASSING = 88
const ARCH = 176
const IN_RING = 46
const DRAWN_BACK = 130

const pointsAt = ({ at }: Cast, places: readonly Place[]): Point[] => places.map((place) => at(...place))

/** Around the lead in the middle of the couple's place, from one eighth of a circle to another. They go clockwise from in front of him. */
const aroundLead = (home: number, from: number, to: number): Place[] => {
  const places: Place[] = []
  const direction = Math.sign(to - from)
  for (let eighth = from; eighth !== to + direction; eighth += direction) {
    const angle = (eighth * Math.PI) / 4
    places.push([PASSING * Math.cos(angle) - home, PASSING * Math.sin(angle)])
  }
  return places
}

/** The opposite follow, the lead's partner and the opposite follow again go under his arms, and he turns under too */
const passUnderArches = (cast: Cast): Promise<void> => {
  const { lead, follow, oppositeFollow, heading } = cast
  const ahead = heading(0)
  const home = homeDistance(lead.role)
  const [firstBeats, nextBeats] = [6, 5]
  return performParts([
    [lead, [
      travel(pointsAt(cast, [[-home, 0]]), { beats: 2, keepFacing: true }),
      turn(Turns.RIGHT, 360, { beats: firstBeats - 2, fullTurn: true }),
      turn(Turns.LEFT, 360, { beats: nextBeats, fullTurn: true }),
      turn(Turns.RIGHT, 360, { beats: nextBeats, fullTurn: true }),
    ]],
    [follow, [
      wait(1),
      travel(pointsAt(cast, [[-home, ARCH]]), { beats: 2, keepFacing: true }),
      wait(firstBeats - 3),
      travel(pointsAt(cast, aroundLead(home, 1, -6)), { beats: nextBeats, endFacing: ahead }),
      travel(pointsAt(cast, [[-home, ARCH]]), { beats: 1.5, keepFacing: true }),
      wait(nextBeats - 3),
      travel(pointsAt(cast, [[-home + 40, PASSING + 15]]), { beats: 1.5, keepFacing: true }),
    ]],
    [oppositeFollow, [
      travel(pointsAt(cast, [[20, -30], ...aroundLead(home, 0, 6)]), { beats: firstBeats, endFacing: ahead }),
      travel(pointsAt(cast, [[-home, -ARCH]]), { beats: 1.5, keepFacing: true }),
      wait(nextBeats - 1.5),
      travel(
        pointsAt(cast, [...aroundLead(home, -1, 5), [-home + 60, -PASSING - 14]]),
        { beats: nextBeats, endFacing: ahead },
      ),
    ]],
  ])
}

/** Places in the ring of four, with everyone nearest their own home */
const ringPlace = ({ lead, follow, oppositeLead }: Cast, dancer: Dancer): Place => [
  dancer === lead || dancer === follow ? -IN_RING : IN_RING,
  dancer === follow || dancer === oppositeLead ? IN_RING : -IN_RING,
]

const everyone = ({ lead, follow, oppositeLead, oppositeFollow }: Cast) => [lead, follow, oppositeLead, oppositeFollow]

/** Half way around in a ring of four. Facing in, anticlockwise is to your right. */
const halfWayRound = (side: LeftOrRight, beats: number): Action[] => [
  orbit(Pivots.SET_CENTER, side === StepDirections.RIGHT ? Turns.LEFT : Turns.RIGHT, 180, { beats }),
  ...twoThreesSteps(side),
]

const joinRing = (cast: Cast): Promise<void> =>
  performParts(everyone(cast).map((dancer): [Dancer, Action[]] => {
    const point = cast.at(...ringPlace(cast, dancer))
    return [dancer, [
      together(
        [travel([point], { beats: 2, keepFacing: true })],
        [face(headingBetween(point, positionManager.setCenter), { beats: 2 })],
      ),
      ...halfWayRound(StepDirections.RIGHT, 2),
    ]]
  }))

/**
 * After half a turn of the ring the couples are on each other's side. The opposite couple go under the leading couple's
 * arch and turn away from each other, and the leading couple go backwards under theirs.
 */
const archesInTheRing = (cast: Cast): Promise<void> => {
  const { lead, follow, oppositeLead, oppositeFollow, at, heading } = cast
  const center = positionManager.setCenter
  const makeArch = (dancer: Dancer, side: -1 | 1): [Dancer, Action[]] => {
    const end = at(IN_RING, side * IN_RING)
    return [dancer, [
      together(
        [
          travel([at(35, side * 122)], { beats: 1.25, keepFacing: true }),
          travel([at(-35, side * 122)], { beats: 2.75, keepFacing: true }),
          travel([at(15, side * 44), end], { beats: 4, keepFacing: true }),
        ],
        [face(heading(180), { beats: 1 }), wait(6), face(headingBetween(end, center), { beats: 1 })],
      ),
    ]]
  }
  const goUnder = (dancer: Dancer, side: -1 | 1): [Dancer, Action[]] => {
    const end = at(-IN_RING, side * IN_RING)
    const outwards = side === 1 ? Turns.RIGHT : Turns.LEFT
    return [dancer, [
      together(
        [
          // Once the arch is wide enough
          wait(0.75),
          travel([at(35, side * 42), at(120, side * 45)], { beats: 3.25, keepFacing: true }),
          travel([at(55, side * 130), at(-15, side * 128), end], { beats: 4, keepFacing: true }),
        ],
        // Straight ahead at first, and all the way around to face the ring
        [face(heading(0), { beats: 1 }), wait(3), turn(outwards, 315, { beats: 4 })],
      ),
    ]]
  }
  return performParts(
    [makeArch(lead, 1), makeArch(follow, -1), goUnder(oppositeLead, -1), goUnder(oppositeFollow, 1)],
    { others: () => makeRoom(8) },
  )
}

/** Partners draw back from the ring, and turn each other home */
const turnHome = (cast: Cast): Promise<void> => inParts('', async (part) => {
  const { formation } = getDanceMaster().state
  const homeOf = (dancer: Dancer) => positionManager.get(formation, dancer.role)
  const swing = (dancer: Dancer, other: Dancer): [Dancer, Action[]] => [dancer, [
    turnWith(dancer, other, Turns.RIGHT, {
      beats: 6, degrees: 360, endAt: homeOf(dancer), otherEndAt: homeOf(other), endFacing: homeOf(dancer).rotation,
    }),
  ]]
  const { lead, follow, oppositeLead, oppositeFollow } = cast
  await part('drawBack', () => performParts(everyone(cast).map((dancer) => {
    const [ahead, right] = ringPlace(cast, dancer)
    return [dancer, [travel([cast.at(Math.sign(ahead) * DRAWN_BACK, right)], { beats: 2, keepFacing: true })]]
  })))
  await part('turnPartner', () => performParts([
    swing(lead, follow), swing(follow, lead), swing(oppositeLead, oppositeFollow), swing(oppositeFollow, oppositeLead),
  ]))
})

/**
 * The follow of the opposite couple comes over and goes under the leading couple's arch, the follow of that couple goes
 * under on the other side, and then the first one again. They take in her partner for a ring to the right, the couples
 * pass under each other's arches, go back to the left, and swing home.
 */
const archesAndRing = (couple: LeadingCouple, title: string): Promise<void> =>
  inParts(title, async (part) => {
    const cast = castFor(couple)
    await part('passUnderArches', () => passUnderArches(cast))
    await part('joinRing', () => joinRing(cast))
    await part('archesInTheRing', () => archesInTheRing(cast))
    await part('halfWayRoundToTheLeft', () =>
      performParts(everyone(cast).map((dancer) => [dancer, halfWayRound(StepDirections.LEFT, 4)])))
    await part('turnHome', () => turnHome(cast))
  })

export const firstTopsArchesAndRing = (): Promise<void> => archesAndRing(Couples.FIRST_TOPS, 'First Tops Arches and Ring')
export const secondTopsArchesAndRing = (): Promise<void> =>
  archesAndRing(Couples.SECOND_TOPS, 'Second Tops Arches and Ring')
export const firstSidesArchesAndRing = (): Promise<void> =>
  archesAndRing(Couples.FIRST_SIDES, 'First Sides Arches and Ring')
export const secondSidesArchesAndRing = (): Promise<void> =>
  archesAndRing(Couples.SECOND_SIDES, 'Second Sides Arches and Ring')

declareTraits(
  [firstTopsArchesAndRing, secondTopsArchesAndRing, firstSidesArchesAndRing, secondSidesArchesAndRing],
  MoveTraits.SPINS,
)

declareFormation([firstTopsArchesAndRing, secondTopsArchesAndRing], ...SQUARE_SETS)
declareFormation([firstSidesArchesAndRing, secondSidesArchesAndRing], Formations.EIGHT_HAND_SQUARE)
