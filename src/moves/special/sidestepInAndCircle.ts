import { Couples, EndFacing, Formations, MoveTraits, Relationships, StepDirections, Turns } from '../../enums'
import { face, together, travel, walkTo } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, relatedSpot, spotOf } from '../core/spots'
import { turnByHand } from '../partner/turnByHand'
import { twoThreesSteps } from '../steps/shared'
import { makeWay } from './makeWay'
import type { Action } from '../core/actions'
import type { CouplesName, Dancer } from '../../types'

// All in full-size pixels from the middle of the set, as seen from the couple's own place
const IN_THE_MIDDLE = { ahead: 65, beside: 50 }
// For the follow, who goes around the lead on the right. For the lead it's the mirror image.
const AROUND_THE_NEXT = [
  { ahead: -80, right: 108 },
  { ahead: -5, right: 200 },
  { ahead: -60, right: 292 },
  { ahead: -150, right: 290 },
  { ahead: -205, right: 200 },
]
const MAKE_WAY_DISTANCE = 30

const homeOf = (dancer: Dancer) => positionManager.get(getDanceMaster().state.formation, spotOf(dancer))
const sideOf = (dancer: Dancer) => (getDanceMaster().isLead(spotOf(dancer)) ? -1 : 1)

/** Facing your partner, sidestep towards the opposite couple and back */
const sidestepIn = (couple: CouplesName): Promise<void> =>
  perform(
    (dancer) => {
      const middle = pointSeenFrom(spotOf(dancer), {
        ahead: IN_THE_MIDDLE.ahead,
        right: sideOf(dancer) * IN_THE_MIDDLE.beside,
      })
      return [
        together([walkTo(middle, { beats: 4 })], [face(EndFacing.PARTNER, { beats: 1 })]),
        ...twoThreesSteps(StepDirections.RIGHT),
        walkTo(homeOf(dancer), { beats: 4 }),
        ...twoThreesSteps(StepDirections.RIGHT),
      ]
    },
    { title: '', whosActive: couple },
  )

/** The lead goes around the follow on the left while the follow goes around the lead on the right */
const circleTheNextDancers = (couple: CouplesName): Promise<void> =>
  perform(
    (dancer): Action[] => {
      const beats = 8
      if (isActive(dancer, couple)) {
        const points = AROUND_THE_NEXT.map(({ ahead, right }) =>
          pointSeenFrom(spotOf(dancer), { ahead, right: right * sideOf(dancer) }),
        )
        return [travel([...points, homeOf(dancer)], { beats, endFacing: EndFacing.PARTNER })]
      }
      const opposite = relatedSpot(dancer, Relationships.OPPOSITE)
      const isAcross = Object.values(getDanceMaster().state.dancers).some(
        (other) => spotOf(other) === opposite && isActive(other, couple),
      )
      return isAcross ? [] : makeWay(dancer, { beats, distance: MAKE_WAY_DISTANCE })
    },
    { title: '' },
  )

/**
 * One couple sidesteps in and back, turns, goes around the dancers on either side, and turns again into place.
 */
const sidestepInAndCircle = (couple: CouplesName, title: string): Promise<void> =>
  inParts(title, async (part) => {
    const turnOnce = () =>
      turnByHand(Relationships.PARTNER, Turns.RIGHT, {
        title: '',
        halves: 2,
        beats: 4,
        endFacing: EndFacing.CENTER,
        whosActive: couple,
      })
    await part('sidestepIn', () => sidestepIn(couple))
    await part('turnPartnerByTheRight', () => turnOnce())
    await part('circleTheNextDancers', () => circleTheNextDancers(couple))
    await part('turnPartnerIntoPlace', () => turnOnce())
  })

export const firstTopsSidestepInAndCircle = (): Promise<void> =>
  sidestepInAndCircle(Couples.FIRST_TOPS, 'First Tops Sidestep In and Circle')
export const secondTopsSidestepInAndCircle = (): Promise<void> =>
  sidestepInAndCircle(Couples.SECOND_TOPS, 'Second Tops Sidestep In and Circle')
export const firstSidesSidestepInAndCircle = (): Promise<void> =>
  sidestepInAndCircle(Couples.FIRST_SIDES, 'First Sides Sidestep In and Circle')
export const secondSidesSidestepInAndCircle = (): Promise<void> =>
  sidestepInAndCircle(Couples.SECOND_SIDES, 'Second Sides Sidestep In and Circle')

declareTraits(
  [
    firstTopsSidestepInAndCircle, secondTopsSidestepInAndCircle,
    firstSidesSidestepInAndCircle, secondSidesSidestepInAndCircle,
  ],
  MoveTraits.SPINS,
)

declareFormation(
  [firstTopsSidestepInAndCircle, secondTopsSidestepInAndCircle, firstSidesSidestepInAndCircle, secondSidesSidestepInAndCircle],
  Formations.EIGHT_HAND_SQUARE,
)
