import { Couples, EndFacing, Formations, MoveTraits, Pivots, Relationships, StepDirections, Turns } from '../../enums'
import { headerManager } from '../../header'
import { orbit, step, travel, wait } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, pointSeenFrom, relatedSpot, spotOf } from '../core/spots'
import { headingBetween } from '../core/turn'
import { sidesDanceAround, topsDanceAround } from '../house/couplesDanceAround'
import { turnByHand } from '../partner/turnByHand'
import { turnWith } from '../partner/turnWith'
import {
  sideLeadsCrossByTheLeft,
  sideLeadsCrossByTheRight,
  topLeadsCrossByTheLeft,
  topLeadsCrossByTheRight,
} from './leadsCross'
import type { CouplesName, LeftOrRight } from '../../types'

type Group = typeof Couples.TOPS | typeof Couples.SIDES

const CROSSINGS = {
  [Couples.TOPS]: { left: topLeadsCrossByTheLeft, right: topLeadsCrossByTheRight, around: topsDanceAround },
  [Couples.SIDES]: { left: sideLeadsCrossByTheLeft, right: sideLeadsCrossByTheRight, around: sidesDanceAround },
}

// In full-size pixels from the middle of the set, as seen from the couple's own place. For the follow, who goes around
// the opposite lead on the right. For the lead it's the mirror image.
const THROUGH_AND_AROUND = [
  { ahead: 90, right: 46 },
  { ahead: 200, right: 46 },
  { ahead: 285, right: 100 },
  { ahead: 285, right: 190 },
  { ahead: 210, right: 215 },
  { ahead: 140, right: 135 },
]
const IN_STAR = 53
const MAKE_WAY_DISTANCE = 60

/** One couple goes through between the opposite couple and around them, and then all four go in to the middle */
const passThroughAndAround = (couple: CouplesName, group: Group): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotOf(dancer)
      const isLead = getDanceMaster().isLead(spot)
      const side = isLead ? -1 : 1
      // Everyone goes past the middle, and half a turn around it brings them back to their own side
      const inStar = pointSeenFrom(spot, { ahead: IN_STAR, right: side * IN_STAR })
      // Clockwise, with the middle on your right
      const endFacing = headingBetween(inStar, positionManager.setCenter) - 90
      if (isActive(dancer, couple)) {
        const points = THROUGH_AND_AROUND.map(({ ahead, right }) => pointSeenFrom(spot, { ahead, right: right * side }))
        return [travel([...points, inStar], { beats: 8, endFacing })]
      }
      const away = isLead ? StepDirections.LEFT : StepDirections.RIGHT
      return [
        step(away, MAKE_WAY_DISTANCE, { beats: 1.5 }),
        wait(2.5),
        // Out of the way before the others have come all the way around
        travel([inStar], { beats: 3, endFacing }),
        wait(1),
      ]
    },
    { title: '', whosActive: group },
  )

const rightHandsAcross = (group: Group): Promise<void> =>
  perform([orbit(Pivots.SET_CENTER, Turns.RIGHT, 180, { beats: 4 })], { title: '', whosActive: group })

const turnPartnerBackToPlace = (group: Group): Promise<void> =>
  perform(
    (dancer) => {
      const { formation } = getDanceMaster().state
      const partnerSpot = relatedSpot(dancer, Relationships.PARTNER)
      return [
        turnWith(dancer, dancerOn(partnerSpot), Turns.RIGHT, {
          beats: 4,
          degrees: 180,
          endAt: positionManager.get(formation, spotOf(dancer)),
          otherEndAt: positionManager.get(formation, partnerSpot),
          endFacing: EndFacing.CENTER,
        }),
      ]
    },
    { title: '', whosActive: group },
  )

/**
 * One couple goes through and around the opposite couple, all four put right hands across and turn their partners back
 * into place. The leads cross to turn the opposite follow, come back to their partner, and the couples dance around
 * each other.
 */
const circleAndCross = (couple: CouplesName, group: Group, title: string): Promise<void> =>
  headerManager.keepTitle(title, async () => {
    const { left, right, around } = CROSSINGS[group]
    const turnFollow = (hand: LeftOrRight) =>
      turnByHand(Relationships.PARTNER, hand, {
        title: '',
        halves: 2,
        beats: 4,
        endFacing: EndFacing.CENTER,
        whosActive: group,
      })
    await passThroughAndAround(couple, group)
    await rightHandsAcross(group)
    await turnPartnerBackToPlace(group)
    await left()
    await turnFollow(Turns.LEFT)
    await right()
    await turnFollow(Turns.RIGHT)
    await around()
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
