import { Couples, Directions, EndFacing, MoveTraits, Pivots, Role, Turns } from '../../enums'
import { orbit, travel, turn } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters, spotOf } from '../core/spots'
import { titleFor } from '../core/title'
import { forwardOffset, headingBetween } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight, Point, WhosActive } from '../../types'

// How far the four dancers are from the middle, in full-size pixels
const STAR_RADIUS = 75
const DEGREES_IN_STAR = 270

interface HandsAcrossOptions {
  title: string
  whosActive: WhosActive
  /** Finish this many couples' places to the right of where you started */
  quartersOn?: number
}

/** The nearest quarter of the star, so its four dancers are always evenly spaced */
const starHeading = (from: Point): number =>
  Math.floor(headingBetween(positionManager.setCenter, from) / 90) * 90 + 45

const starPoint = (heading: number): Point => {
  const { setCenter, scaleFactor } = positionManager
  const offset = forwardOffset(heading, STAR_RADIUS * scaleFactor)
  return { x: setCenter.x + offset.x, y: setCenter.y + offset.y }
}

/** Dancing with your right hand in the middle takes you clockwise */
const signed = (hand: LeftOrRight, degrees: number) => (hand === Turns.RIGHT ? degrees : -degrees)

/** Go in to the star a little ahead of your place, already looking the way it turns */
const goIn = (dancer: Dancer, hand: LeftOrRight): Action => {
  const home = positionManager.get(getDanceMaster().state.formation, spotOf(dancer))
  const heading = starHeading(home) + signed(hand, 45)
  return travel([starPoint(heading)], { beats: 2, endFacing: heading + signed(hand, 90) })
}

/** Four dancers put one hand in the middle and dance once around, from their places and back to them */
export const handAcross = (
  hand: LeftOrRight,
  { title, whosActive, quartersOn = 0 }: HandsAcrossOptions,
): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotAfterQuarters(dancer, Directions.RIGHT, quartersOn)
      const end = positionManager.get(getDanceMaster().state.formation, spot)
      return [
        goIn(dancer, hand),
        // Going to the right is anticlockwise
        orbit(Pivots.SET_CENTER, hand, DEGREES_IN_STAR - signed(hand, 90 * quartersOn), { beats: 4 }),
        travel([end], { beats: 2, endFacing: EndFacing.PARTNER }),
      ]
    },
    { title, whosActive },
  )

/** Right hands across and back with the left */
const handsAcrossAndBack = ({ title, whosActive }: HandsAcrossOptions): Promise<void> =>
  perform(
    (dancer) => [
      goIn(dancer, Turns.RIGHT),
      orbit(Pivots.SET_CENTER, Turns.RIGHT, DEGREES_IN_STAR, { beats: 5 }),
      // Turn in towards the middle to change hands
      turn(Turns.RIGHT, 180, { beats: 2 }),
      orbit(Pivots.SET_CENTER, Turns.LEFT, DEGREES_IN_STAR, { beats: 5 }),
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
export const topsRightHandAcross = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Tops Right Hand Across', whosActive: Couples.TOPS })
export const sidesRightHandAcross = (): Promise<void> =>
  handAcross(Turns.RIGHT, { title: 'Sides Right Hand Across', whosActive: Couples.SIDES })

declareTraits(
  [
    followsHandsAcross, leadsHandsAcross, followsRightHandAcross, leadsRightHandAcross, leadsRightHandAcrossAndOn,
    topsHandsAcross, topsRightHandAcross, sidesRightHandAcross,
  ],
  MoveTraits.SPINS,
)
