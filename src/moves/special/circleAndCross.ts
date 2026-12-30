import { Couples, EndFacing, Formations, MoveTraits, Relationships, Role, Turns } from '../../enums'
import { face, orbit, rotateAround, together, travel, wait } from '../core/actions'
import { castFor, performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { isActive } from '../core/isActive'
import { inParts } from '../core/parts'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, relatedSpot, spotAcross, spotOf } from '../core/spots'
import { headingBetween } from '../core/turn'
import { sidesDanceAround, topsDanceAround } from '../house/couplesDanceAround'
import { turnWith } from '../partner/turnWith'
import { goStraightAcross, placeOf, turnEachOther } from './straightAcross'
import type { Action } from '../core/actions'
import type { LeadingCouple } from '../core/cast'
import type { Dancer, Point } from '../../types'

type Group = typeof Couples.TOPS | typeof Couples.SIDES

/** Where someone is in full-size pixels, as seen by the leading couple. `ahead` is from the opposite couple's line. */
interface FloorPoint {
  ahead: number
  right: number
  /** On the way over there, how much of it to leave out when the couples are closer together than in a square */
  shorten?: number
}

// One point for every beat. There's only room for one between the opposite couple, so the follow goes first.
/** Through the gap and around the opposite lead */
const FOLLOW_GOES: FloorPoint[] = [
  { ahead: -297, right: 42, shorten: 0.6 },
  { ahead: -180, right: 10, shorten: 0.25 },
  { ahead: -52, right: 0 },
  { ahead: 62, right: 14 },
  { ahead: 72, right: 114 },
  { ahead: -11, right: 155 },
  { ahead: -90, right: 112 },
]
/** Through the gap just behind her, and around the opposite follow */
const LEAD_GOES: FloorPoint[] = [
  { ahead: -340, right: -66, shorten: 0.5 },
  { ahead: -260, right: -50, shorten: 0.22 },
  { ahead: -140, right: -8 },
  { ahead: -32, right: 0 },
  { ahead: 80, right: -18 },
  { ahead: 44, right: -154 },
  { ahead: -76, right: -136 },
]
/** The middle of the star is close to the opposite couple, who only have to step in to it */
const STAR_MIDDLE: FloorPoint = { ahead: -120, right: 0 }
const IN_STAR = 48
const COUPLE_HALF_WIDTH = 75
const SQUARE_HOME_DISTANCE = 200
const CIRCLING_BEATS = 8
const STEPPING_IN_BEATS = 1
const STAR_BEATS = 4
const TURNING_HOME_BEATS = 4

/** The four dancers of the figure, with their places in the star. They're in the same ones before and after it. */
const planStar = (couple: LeadingCouple) => {
  const cast = castFor(couple)
  const { setCenter, scaleFactor } = positionManager
  const home = positionManager.get(getDanceMaster().state.formation, spotOf(cast.oppositeLead))
  const fromCenter = Math.hypot(home.x - setCenter.x, home.y - setCenter.y) / scaleFactor
  const oppositeLine = Math.sqrt(fromCenter ** 2 - COUPLE_HALF_WIDTH ** 2)
  const closer = 2 * (SQUARE_HOME_DISTANCE - oppositeLine)
  const at = ({ ahead, right, shorten = 0 }: FloorPoint) => cast.at(oppositeLine + ahead + shorten * closer, right)
  const middle = at(STAR_MIDDLE)
  const inStar = (ahead: number, right: number) => at({ ahead: STAR_MIDDLE.ahead + ahead * IN_STAR, right: right * IN_STAR })
  return {
    ...cast,
    at,
    middle,
    leadInStar: inStar(-1, -1),
    followInStar: inStar(-1, 1),
    oppositeLeadInStar: inStar(1, 1),
    oppositeFollowInStar: inStar(1, -1),
  }
}

type Star = ReturnType<typeof planStar>

/** The way you look when you dance clockwise around the star, with your right hand in the middle */
const headingInStar = ({ middle }: Star, point: Point): number => headingBetween(middle, point) + 90

/** One couple goes between the opposite couple and around them. The others stand still until it's time for the star. */
const goThroughAndAround = (star: Star): Promise<void> => {
  const { lead, follow, oppositeLead, oppositeFollow, at, middle } = star
  const goAround = (points: FloorPoint[], end: Point, endFacing: number) =>
    travel([...points.map(at), end], { beats: CIRCLING_BEATS, endFacing, sameTimeEach: true })
  const stepIn = (point: Point) => [
    wait(CIRCLING_BEATS - STEPPING_IN_BEATS),
    together(
      [travel([point], { beats: STEPPING_IN_BEATS, keepFacing: true })],
      [face(headingBetween(point, middle), { beats: STEPPING_IN_BEATS })],
    ),
  ]
  return performParts([
    // She comes in the way the star goes, and everyone else gives a hand to the middle first
    [follow, [goAround(FOLLOW_GOES, star.followInStar, headingInStar(star, star.followInStar))]],
    [lead, [goAround(LEAD_GOES, star.leadInStar, headingBetween(star.leadInStar, middle))]],
    [oppositeLead, stepIn(star.oppositeLeadInStar)],
    [oppositeFollow, stepIn(star.oppositeFollowInStar)],
  ])
}

/** All four, once around with right hands in the middle */
const rightHandsAcross = (star: Star): Promise<void> => {
  const { middle } = star
  const around = (dancer: Dancer, point: Point): [Dancer, Action[]] => {
    const quarter = rotateAround(point, middle, Turns.RIGHT, 90)
    return [dancer, [
      orbit(middle, Turns.RIGHT, 90, { beats: STAR_BEATS / 4, endFacing: headingInStar(star, quarter) }),
      orbit(middle, Turns.RIGHT, 270, { beats: (STAR_BEATS * 3) / 4 }),
    ]]
  }
  return performParts([
    around(star.lead, star.leadInStar),
    around(star.follow, star.followInStar),
    around(star.oppositeLead, star.oppositeLeadInStar),
    around(star.oppositeFollow, star.oppositeFollowInStar),
  ])
}

/** The leading couple turn each other by the right all the way home, and the others step back into place */
const turnHome = ({ lead, follow, oppositeLead, oppositeFollow }: Star): Promise<void> => {
  const turnPartner = (dancer: Dancer, partner: Dancer): [Dancer, Action[]] => [dancer, [
    turnWith(dancer, partner, Turns.RIGHT, {
      beats: TURNING_HOME_BEATS,
      degrees: 360,
      endAt: placeOf(dancer.role),
      otherEndAt: placeOf(partner.role),
      endFacing: EndFacing.CENTER,
    }),
  ]]
  const stepBack = (dancer: Dancer): [Dancer, Action[]] => [dancer, [
    together(
      [travel([placeOf(dancer.role)], { beats: 2, keepFacing: true })],
      [face(placeOf(dancer.role).rotation, { beats: 2 })],
    ),
  ]]
  return performParts([
    turnPartner(lead, follow),
    turnPartner(follow, lead),
    stepBack(oppositeLead),
    stepBack(oppositeFollow),
  ])
}

/**
 * Both leads go straight across and turn the opposite follow by the left into the opposite lead's place. Then they go
 * straight across to their partner, and turn them by the right into place.
 */
const crossAndBack = (group: Group): Promise<void> => inParts('', async (part) => {
  const { dancers } = getDanceMaster().state
  const parts = Object.values(dancers).filter((dancer) => isActive(dancer, [group, Role.LEAD])).map((lead) => {
    const [home, across] = [spotOf(lead), spotAcross(lead)]
    const partner = dancerOn(relatedSpot(lead, Relationships.PARTNER))
    return { lead, partner, home, across, opposite: dancerOn(relatedSpot(dancerOn(across), Relationships.PARTNER)) }
  })
  await part('leadsGoStraightAcross', () => goStraightAcross(parts.map(({ lead, opposite }) => [lead, opposite])))
  await part('turnOppositeByTheLeft', () => performParts(parts.flatMap(({ lead, opposite, across }) =>
    turnEachOther([lead, opposite], Turns.LEFT, {
      beats: 4,
      degrees: 450,
      // He looks across at his partner before they are all the way around
      leadEnds: { at: placeOf(across), facing: EndFacing.CENTER, lookOnwardsAfter: 270 },
      followEnds: { at: placeOf(spotOf(opposite)), facing: EndFacing.CENTER, lookOnwardsAfter: 360 },
    }))))
  await part('leadsGoToPartner', () => goStraightAcross(parts.map(({ lead, partner }) => [lead, partner])))
  await part('turnPartnerIntoPlace', () => performParts(parts.flatMap(({ lead, partner, home }) =>
    // They stay face to face, to dance around next
    turnEachOther([lead, partner], Turns.RIGHT, {
      beats: 4,
      degrees: 270,
      leadEnds: { at: placeOf(home) },
      followEnds: { at: placeOf(spotOf(partner)) },
    }))))
})

/**
 * One couple goes between the opposite couple and around them while they stand still, all four dance around with right
 * hands across, and the leading couple turn each other home. The leads go straight across to the opposite follow and
 * turn her into the opposite lead's place, go straight across to their partner and turn them into place, and the
 * couples dance around each other.
 */
const circleAndCross = (couple: LeadingCouple, group: Group, title: string): Promise<void> =>
  inParts(title, async (part) => {
    const star = planStar(couple)
    await part('goThroughAndAround', () => goThroughAndAround(star))
    await part('rightHandsAcross', () => rightHandsAcross(star))
    await part('turnHome', () => turnHome(star))
    await part('crossAndBack', () => crossAndBack(group))
    if (group === Couples.TOPS) await part(topsDanceAround)
    else await part(sidesDanceAround)
  })

export const firstTopsCircleAndCross = (): Promise<void> =>
  circleAndCross(Couples.FIRST_TOPS, Couples.TOPS, 'First Tops Circle and Cross')
export const secondTopsCircleAndCross = (): Promise<void> =>
  circleAndCross(Couples.SECOND_TOPS, Couples.TOPS, 'Second Tops Circle and Cross')
export const firstSidesCircleAndCross = (): Promise<void> =>
  circleAndCross(Couples.FIRST_SIDES, Couples.SIDES, 'First Sides Circle and Cross')
export const secondSidesCircleAndCross = (): Promise<void> =>
  circleAndCross(Couples.SECOND_SIDES, Couples.SIDES, 'Second Sides Circle and Cross')

declareTraits(
  [firstTopsCircleAndCross, secondTopsCircleAndCross, firstSidesCircleAndCross, secondSidesCircleAndCross],
  MoveTraits.SPINS,
)

declareFormation([firstTopsCircleAndCross, secondTopsCircleAndCross], ...SQUARE_SETS)
declareFormation([firstSidesCircleAndCross, secondSidesCircleAndCross], Formations.EIGHT_HAND_SQUARE)
