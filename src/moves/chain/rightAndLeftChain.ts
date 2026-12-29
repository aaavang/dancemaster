import { Couples, EndFacing, Formations, MoveTraits, Relationships } from '../../enums'
import { travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'
import { titleFor } from '../core/title'
import type { Group } from '../core/title'
import type { Point } from '../../types'

// Where dancers pass each other, in full-size pixels from the middle of the set. Leads pass the opposite follow on the
// outside and their partner on the inside.
const OUTSIDE = 128
const INSIDE = 44
const PASSING_PARTNER = 40

/**
 * Two couples chain once around: right hand to the opposite, left to your partner, right to the opposite again and left
 * to your partner. The leads go clockwise.
 */
const rightAndLeftChain = (couples: Group): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const { formation } = danceMaster.state
      const home = spotOf(dancer)
      const isLead = danceMaster.isLead(home)
      const side = isLead ? -1 : 1
      const places = [home]
      for (const next of [Relationships.OPPOSITE, Relationships.PARTNER, Relationships.OPPOSITE, Relationships.PARTNER]) {
        places.push(danceMaster.getPositionNameFromRelationship(places.at(-1)!, next))
      }
      const homeAhead = formation === Formations.TWO_FACING_TWO ? -175 : -200
      const across = side * (isLead ? OUTSIDE : INSIDE)
      // The leads are nearer the middle when they pass their partner
      const pastPartner = Math.abs(homeAhead) - (isLead ? 1 : -1) * PASSING_PARTNER
      const passing: Point[] = [
        pointSeenFrom(home, { ahead: 0, right: across }),
        pointSeenFrom(home, { ahead: pastPartner, right: 0 }),
        pointSeenFrom(home, { ahead: 0, right: -across }),
        pointSeenFrom(home, { ahead: -pastPartner, right: 0 }),
      ]
      const points = passing.flatMap((point, i) => [point, positionManager.get(formation, places[i + 1])])
      return [travel(points, { beats: 16, sameTimeEach: true, endFacing: EndFacing.CENTER })]
    },
    { title: titleFor(couples, 'Right and Left Chain'), whosActive: couples },
  )

export const topsRightAndLeftChain = (): Promise<void> => rightAndLeftChain(Couples.TOPS)
export const sidesRightAndLeftChain = (): Promise<void> => rightAndLeftChain(Couples.SIDES)

declareTraits([topsRightAndLeftChain, sidesRightAndLeftChain], MoveTraits.SPINS)

declareFormation([topsRightAndLeftChain], ...SQUARE_SETS)
declareFormation([sidesRightAndLeftChain], Formations.EIGHT_HAND_SQUARE)
