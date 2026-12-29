import { Couples, Directions, EndFacing, Formations, MoveTraits, Role, Turns } from '../../enums'
import { orbit, travel, turn } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { WITH_SIDES, WITH_TOPS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters, spotOf } from '../core/spots'
import { titleFor } from '../core/title'
import { forwardOffset, headingBetween, oppositeTurn } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight, Point, WhosActive } from '../../types'

// How far the four dancers are from the middle, in full-size pixels
const STAR_RADIUS = 75
const DEGREES_IN_STAR = 270

interface HandsAcrossOptions {
  title: string
  whosActive: WhosActive
  /** The middle of the star, if it's not the middle of the set */
  middleFor?: (dancer: Dancer) => Point
  /** Finish this many couples' places to the right of where you started */
  quartersOn?: number
}

interface HandsAcrossAndBackOptions {
  title: string
  whosActive: WhosActive
  middleFor?: (dancer: Dancer) => Point
  firstHand?: LeftOrRight
}

/** The nearest quarter of the star, so its four dancers are always evenly spaced */
const starHeading = (middle: Point, from: Point): number =>
  Math.floor(headingBetween(middle, from) / 90) * 90 + 45

const starPoint = (middle: Point, heading: number): Point => {
  const offset = forwardOffset(heading, STAR_RADIUS * positionManager.scaleFactor)
  return { x: middle.x + offset.x, y: middle.y + offset.y }
}

const middleOfSet = () => positionManager.setCenter

/** Dancing with your right hand in the middle takes you clockwise */
const signed = (hand: LeftOrRight, degrees: number) => (hand === Turns.RIGHT ? degrees : -degrees)

/** Go in to the star a little ahead of your place, already looking the way it turns */
const goIn = (dancer: Dancer, hand: LeftOrRight, middle: Point): Action => {
  const home = positionManager.get(getDanceMaster().state.formation, spotOf(dancer))
  const heading = starHeading(middle, home) + signed(hand, 45)
  return travel([starPoint(middle, heading)], { beats: 2, endFacing: heading + signed(hand, 90) })
}

/** Four dancers put one hand in the middle and dance once around, from their places and back to them */
export const handAcross = (
  hand: LeftOrRight,
  { title, whosActive, middleFor = middleOfSet, quartersOn = 0 }: HandsAcrossOptions,
): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotAfterQuarters(dancer, Directions.RIGHT, quartersOn)
      const end = positionManager.get(getDanceMaster().state.formation, spot)
      const middle = middleFor(dancer)
      return [
        goIn(dancer, hand, middle),
        // Going to the right is anticlockwise
        orbit(middle, hand, DEGREES_IN_STAR - signed(hand, 90 * quartersOn), { beats: 4 }),
        travel([end], { beats: 2, endFacing: EndFacing.PARTNER }),
      ]
    },
    { title, whosActive },
  )

/** One hand across, right unless it says otherwise, and back with the other */
export const handsAcrossAndBack = ({
  title,
  whosActive,
  middleFor = middleOfSet,
  firstHand = Turns.RIGHT,
}: HandsAcrossAndBackOptions): Promise<void> =>
  perform(
    (dancer) => [
      goIn(dancer, firstHand, middleFor(dancer)),
      orbit(middleFor(dancer), firstHand, DEGREES_IN_STAR, { beats: 5 }),
      // Turn in towards the middle to change hands
      turn(firstHand, 180, { beats: 2 }),
      orbit(middleFor(dancer), oppositeTurn(firstHand), DEGREES_IN_STAR, { beats: 5 }),
      travel([positionManager.get(getDanceMaster().state.formation, spotOf(dancer))], {
        beats: 2,
        endFacing: EndFacing.CENTER,
      }),
    ],
    { title, whosActive },
  )

export const followsHandsAcross = (): Promise<void> =>
  handsAcrossAndBack({ title: 'Follows Hands Across', whosActive: Role.FOLLOW })
export const leadsHandsAcross = (): Promise<void> =>
  handsAcrossAndBack({ title: 'Leads Hands Across', whosActive: Role.LEAD })
export const followsRightHandAcross = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Follows Right Hand Across', whosActive: Role.FOLLOW })
export const leadsRightHandAcross = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Leads Right Hand Across', whosActive: Role.LEAD })
/** Finish next to the follow on the right of your partner */
export const leadsRightHandAcrossAndOn = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Leads Right Hand Across', whosActive: Role.LEAD, quartersOn: 1 })
export const topsHandsAcross = (): Promise<void> =>
  handsAcrossAndBack({ title: titleFor(Couples.TOPS, 'Hands Across'), whosActive: Couples.TOPS })
export const topsLeftHandsAcross = (): Promise<void> =>
  handsAcrossAndBack({
    title: titleFor(Couples.TOPS, 'Left Hands Across'),
    whosActive: Couples.TOPS,
    firstHand: Turns.LEFT,
  })
export const topsRightHandAcross = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Tops Right Hand Across', whosActive: Couples.TOPS })
export const sidesRightHandAcross = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Sides Right Hand Across', whosActive: Couples.SIDES })

declareTraits(
  [
    followsHandsAcross, leadsHandsAcross, followsRightHandAcross, leadsRightHandAcross, leadsRightHandAcrossAndOn,
    topsHandsAcross, topsLeftHandsAcross, topsRightHandAcross, sidesRightHandAcross,
  ],
  MoveTraits.SPINS,
)

declareFormation([topsRightHandAcross, topsHandsAcross, topsLeftHandsAcross], ...WITH_TOPS)
declareFormation([sidesRightHandAcross], ...WITH_SIDES)
declareFormation(
  [followsHandsAcross, followsRightHandAcross, leadsRightHandAcross, leadsRightHandAcrossAndOn],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.TWO_COUPLE_LINES,
  Formations.THREE_COUPLE_RING,
)
declareFormation(
  [leadsHandsAcross],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.TWO_COUPLE_LINES,
  Formations.ALTERNATING_LINES,
  Formations.THREE_COUPLE_RING,
)
