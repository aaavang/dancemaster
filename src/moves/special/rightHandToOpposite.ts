import { Couples, EndFacing, Formations, MoveTraits, Pivots, Relationships, Role, StepDirections, Turns } from '../../enums'
import { orbit, travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { WITH_SIDES, WITH_TOPS } from '../core/formationSets'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotAcross, spotOf } from '../core/spots'
import { titleFor } from '../core/title'
import { headingBetween } from '../core/turn'
import { turnByHand } from '../partner/turnByHand'
import { leadsCross } from './leadsCross'
import type { Group } from '../core/title'
import type { EndFacingType, LeftOrRight } from '../../types'

// In full-size pixels
const TURNING_DISTANCE = 45
const LEAVING = { ahead: 50, right: -20 }

/** The two leads turn each other in the middle, and go on to each other's places */
const leadsTurnInTheMiddle = (couples: Group): Promise<void> =>
  perform(
    (dancer) => {
      const opposite = spotAcross(dancer)
      const { formation } = getDanceMaster().state
      // Clear of each other before turning towards their places. In a big ring, those are straight ahead already.
      const leaving = formation === Formations.EIGHT_COUPLE_RING ? [] : [pointSeenFrom(spotOf(dancer), LEAVING)]
      const inTheMiddle = pointSeenFrom(spotOf(dancer), { ahead: 0, right: -TURNING_DISTANCE })
      return [
        travel([inTheMiddle], { beats: 1.5, endFacing: headingBetween(inTheMiddle, positionManager.setCenter) }),
        orbit(Pivots.SET_CENTER, Turns.RIGHT, 360, { beats: 3, faceToFace: true }),
        travel([...leaving, positionManager.get(formation, opposite)], {
          beats: 1.5,
          endFacing: EndFacing.PARTNER,
        }),
      ]
    },
    { title: '', whosActive: [couples, Role.LEAD] },
  )

/**
 * The leads of two couples turn the opposite follow by the right and their partner by the left, turn each other in the
 * middle by the right, turn the opposite follow by the left, and go home.
 */
const rightHandToOpposite = (couples: Group): Promise<void> =>
  inParts(titleFor(couples, 'Right Hand to Opposite Follow'), async (part) => {
    const cross = () => leadsCross(StepDirections.RIGHT, { title: '', whosActive: [couples, Role.LEAD] })
    const turnFollow = (hand: LeftOrRight, beats: number, endFacing: Exclude<EndFacingType, 'NO_CHANGE'>) =>
      turnByHand(Relationships.PARTNER, hand, { title: '', halves: 2, beats, endFacing, whosActive: couples })
    await part('leadsCross', () => cross())
    await part('turnOppositeByTheRight', () => turnFollow(Turns.RIGHT, 4, EndFacing.CENTER))
    await part('leadsCross', () => cross())
    await part('turnPartnerByTheLeft', () => turnFollow(Turns.LEFT, 4, EndFacing.CENTER))
    await part('leadsTurnInTheMiddle', () => leadsTurnInTheMiddle(couples))
    await part('turnOppositeByTheLeft', () => turnFollow(Turns.LEFT, 6, EndFacing.CENTER))
    await part('leadsCross', () => cross())
  })

export const topsRightHandToOpposite = (): Promise<void> => rightHandToOpposite(Couples.TOPS)
export const sidesRightHandToOpposite = (): Promise<void> => rightHandToOpposite(Couples.SIDES)
export const nextTopsRightHandToOpposite = (): Promise<void> => rightHandToOpposite(Couples.NEXT_TOPS)
export const nextSidesRightHandToOpposite = (): Promise<void> => rightHandToOpposite(Couples.NEXT_SIDES)

declareTraits(
  [topsRightHandToOpposite, sidesRightHandToOpposite, nextTopsRightHandToOpposite, nextSidesRightHandToOpposite],
  MoveTraits.SPINS,
)
declareFormation([nextTopsRightHandToOpposite, nextSidesRightHandToOpposite], Formations.EIGHT_COUPLE_RING)

declareFormation([topsRightHandToOpposite], ...WITH_TOPS)
declareFormation([sidesRightHandToOpposite], ...WITH_SIDES)
