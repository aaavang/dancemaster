import { Couples, Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { face, step, together, travel, wait } from '../core/actions'
import { castFor, performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { TWO_COUPLES_DISTANCE } from '../core/places'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { oppositeTurn } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import type { Action } from '../core/actions'
import type { Cast, LeadingCouple } from '../core/cast'
import type { Dancer, LeftOrRight } from '../../types'

// Everything here is in full-size pixels, as `ahead` and `right` of the middle of the set for the leading couple

/** How far from the line down the middle the leading couple walk, and the others stand to let them through */
const WALKING = 45
const OUT_OF_THE_WAY = 128
const MAKE_WAY_DISTANCE = OUT_OF_THE_WAY - 75
/** Where the leading couple finish turning the others */
const AFTER_TURN = TWO_COUPLES_DISTANCE - 80
const TURN_APART = 88

/** What to do for a lead, and the same mirrored for his partner */
type Side = -1 | 1
const SIDES: readonly Side[] = [-1, 1]

/** The leading couple with the opposite dancer on the same side as each of them */
const pairOn = ({ lead, follow, oppositeLead, oppositeFollow }: Cast, side: Side): [Dancer, Dancer] =>
  side === -1 ? [lead, oppositeFollow] : [follow, oppositeLead]

const outwards = (side: Side) => (side === -1 ? StepDirections.RIGHT : StepDirections.LEFT)

/** Up to the opposite couple, who step apart */
const advance = (cast: Cast, ahead: number, beside: number): Promise<void> =>
  performParts(SIDES.flatMap((side): [Dancer, Action[]][] => {
    const [leading, opposite] = pairOn(cast, side)
    return [
      [leading, [travel([cast.at(ahead, side * beside)], { beats: 4, endFacing: cast.heading(0) })]],
      [opposite, [
        wait(2),
        step(outwards(side), MAKE_WAY_DISTANCE, { beats: 2 }),
      ]],
    ]
  }))

/** Between them and out behind, and turn towards each other to come back */
const passThroughAndReverse = (cast: Cast): Promise<void> =>
  performParts(SIDES.map((side): [Dancer, Action[]] => {
    const [leading] = pairOn(cast, side)
    const direction = side === -1 ? Turns.RIGHT : Turns.LEFT
    const beyond = travel([cast.at(TWO_COUPLES_DISTANCE + 93, side * WALKING)], { beats: 1.75 })
    const back = travel([cast.at(TWO_COUPLES_DISTANCE + 50, side * WALKING)], { beats: 0.75, keepFacing: true })
    return [leading, [beyond, face(cast.heading(180), { beats: 1.5, direction }), back]]
  }))

/** Each of the leading couple turns the opposite dancer on their side once, by the hand nearest to them */
const turnOpposites = (cast: Cast, leadHand: LeftOrRight, beats: number): Promise<void> =>
  performParts(SIDES.flatMap((side): [Dancer, Action[]][] => {
    const [leading, opposite] = pairOn(cast, side)
    const hand = side === -1 ? leadHand : oppositeTurn(leadHand)
    const leadingEnd = cast.at(AFTER_TURN, side * TURN_APART)
    const oppositeEnd = cast.at(TWO_COUPLES_DISTANCE, side * OUT_OF_THE_WAY)
    return [
      [leading, [turnWith(leading, opposite, hand, {
        beats, degrees: 360, endAt: leadingEnd, otherEndAt: oppositeEnd, endFacing: cast.heading(180),
      })]],
      [opposite, [turnWith(opposite, leading, hand, {
        beats, degrees: 360, endAt: oppositeEnd, otherEndAt: leadingEnd, endFacing: cast.heading(180),
      })]],
    ]
  }))

/** The opposite couple close up again, once the others have gone */
const stepTogether = (cast: Cast): [Dancer, Action[]][] =>
  SIDES.map((side) => {
    const [, opposite] = pairOn(cast, side)
    return [opposite, [
      wait(1),
      step(oppositeTurn(outwards(side)), MAKE_WAY_DISTANCE, { beats: 2 }),
    ]]
  })

/** The leading couple go home hand in hand, and turn around on the way in */
const leadBack = (cast: Cast): Promise<void> => {
  const { formation } = getDanceMaster().state
  return performParts([
    ...SIDES.map((side): [Dancer, Action[]] => {
      const [leading] = pairOn(cast, side)
      const home = positionManager.get(formation, leading.role)
      return [leading, [
        together(
          [travel([cast.at(-60, side * WALKING), home], { beats: 4, keepFacing: true })],
          [face(home.rotation, { beats: 4, direction: side === -1 ? Turns.RIGHT : Turns.LEFT })],
        ),
      ]]
    }),
    ...stepTogether(cast),
  ])
}

/** The leading couple turn each other all the way home */
const turnPartnerHome = (cast: Cast): Promise<void> => {
  const { formation } = getDanceMaster().state
  const { lead, follow } = cast
  const [leadHome, followHome] = [lead, follow].map(({ role }) => positionManager.get(formation, role))
  const turnHome = (dancer: Dancer, other: Dancer, endAt = leadHome, otherEndAt = followHome) =>
    turnWith(dancer, other, Turns.RIGHT, { beats: 8, degrees: 540, endAt, otherEndAt, endFacing: leadHome.rotation })
  return performParts([
    [lead, [turnHome(lead, follow)]],
    [follow, [turnHome(follow, lead, followHome, leadHome)]],
    ...stepTogether(cast),
  ])
}

/**
 * The leading couple pass between the opposite couple, turn back, turn the one on their own side and lead home. They
 * advance again, turn the same dancer the other way, and turn each other home.
 */
const advanceThroughCentre = (couple: LeadingCouple, title: string): Promise<void> =>
  inParts(title, async (part) => {
    const cast = castFor(couple)
    await part('advance', () => advance(cast, TWO_COUPLES_DISTANCE - 85, WALKING))
    await part('passThroughAndReverse', () => passThroughAndReverse(cast))
    await part('turnOppositeByTheRight', () => turnOpposites(cast, Turns.RIGHT, 4))
    await part('leadBack', () => leadBack(cast))
    await part('advance', () => advance(cast, TWO_COUPLES_DISTANCE - 95, TURN_APART))
    await part('turnOppositeByTheLeft', () => turnOpposites(cast, Turns.LEFT, 4))
    await part('turnPartnerHome', () => turnPartnerHome(cast))
  })

/** For two couples facing each other */
export const firstTopsAdvanceThroughCentre = (): Promise<void> =>
  advanceThroughCentre(Couples.FIRST_TOPS, 'First Couple Advance Through Centre')
export const secondTopsAdvanceThroughCentre = (): Promise<void> =>
  advanceThroughCentre(Couples.SECOND_TOPS, 'Second Couple Advance Through Centre')

declareTraits([firstTopsAdvanceThroughCentre, secondTopsAdvanceThroughCentre], MoveTraits.SPINS)
declareFormation([firstTopsAdvanceThroughCentre, secondTopsAdvanceThroughCentre], Formations.TWO_FACING_TWO)
