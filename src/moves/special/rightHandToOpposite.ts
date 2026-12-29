import { Couples, Directions, EndFacing, MoveTraits, Pivots, Relationships, Role, Turns } from '../../enums'
import { headerManager } from '../../header'
import { orbit, travel } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotAfterQuarters, spotOf } from '../core/spots'
import { headingBetween } from '../core/turn'
import { turnByHand } from '../partner/turnByHand'
import { sideLeadsCrossByTheRight, topLeadsCrossByTheRight } from './leadsCross'
import type { EndFacingType, LeftOrRight } from '../../types'

type Group = typeof Couples.TOPS | typeof Couples.SIDES

// In full-size pixels
const TURNING_DISTANCE = 45

/** The two leads turn each other in the middle, and go on to each other's places */
const leadsTurnInTheMiddle = (couples: Group): Promise<void> =>
  perform(
    (dancer) => {
      const opposite = spotAfterQuarters(dancer, Directions.RIGHT, 2)
      const inTheMiddle = pointSeenFrom(spotOf(dancer), { ahead: 0, right: -TURNING_DISTANCE })
      return [
        travel([inTheMiddle], { beats: 1.5, endFacing: headingBetween(inTheMiddle, positionManager.setCenter) }),
        orbit(Pivots.SET_CENTER, Turns.RIGHT, 360, { beats: 3, faceToFace: true }),
        travel([positionManager.get(getDanceMaster().state.formation, opposite)], {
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
const rightHandToOpposite = (couples: Group, title: string, leadsCross: () => Promise<void>): Promise<void> =>
  headerManager.keepTitle(title, async () => {
    const turnFollow = (hand: LeftOrRight, beats: number, endFacing: Exclude<EndFacingType, 'NO_CHANGE'>) =>
      turnByHand(Relationships.PARTNER, hand, { title: '', halves: 2, beats, endFacing, whosActive: couples })
    await leadsCross()
    await turnFollow(Turns.RIGHT, 4, EndFacing.CENTER)
    await leadsCross()
    await turnFollow(Turns.LEFT, 4, EndFacing.CENTER)
    await leadsTurnInTheMiddle(couples)
    await turnFollow(Turns.LEFT, 6, EndFacing.CENTER)
    await leadsCross()
  })

export const topsRightHandToOpposite = (): Promise<void> =>
  rightHandToOpposite(Couples.TOPS, 'Tops Right Hand to Opposite Follow', topLeadsCrossByTheRight)
export const sidesRightHandToOpposite = (): Promise<void> =>
  rightHandToOpposite(Couples.SIDES, 'Sides Right Hand to Opposite Follow', sideLeadsCrossByTheRight)

declareTraits([topsRightHandToOpposite, sidesRightHandToOpposite], MoveTraits.SPINS)
