import { Formations, MoveTraits, Relationships, StepDirections, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { placeInRing } from '../core/floor'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, pointSeenFrom, spotOf } from '../core/spots'
import { headingBetween } from '../core/turn'
import { turnPartnerIntoPlace } from '../partner/turnPartnerIntoPlace'
import { turnWith } from '../partner/turnWith'
import { twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Dancer, Point, Position, Relationship } from '../../types'

const { PARTNER, CONTRARY } = Relationships

/**
 * The middle of a ring in full-size pixels from the middle of the set, as seen by its top couple, and how far the ring is
 * turned clockwise from having the follows in line with their homes. This way all four dancers go equally far to get
 * into the ring, although the top couple have to turn each other further.
 */
const RING_MIDDLE = { ahead: -170, right: 50 }
const RING_TILT = 40
// From the middle of the ring to the follows, and to the leads who stand back to back
const [FOLLOW_DISTANCE, LEAD_DISTANCE] = [150, 52]
// How far from the contrary follow the leads finish turning them, which leaves room to pass the other lead
const TURNED_DISTANCE = 112

const related = (spot: Position, relationship: Relationship): Position =>
  getDanceMaster().getPositionNameFromRelationship(spot, relationship)

/** Where a couple stand in the ring with their contrary couple, going by the lead's spot */
const placesInRing = (leadSpot: Position) => {
  const { formation } = getDanceMaster().state
  const contraryFollow = related(leadSpot, CONTRARY)
  const topSpot = [leadSpot, contraryFollow].find((spot) => spot.includes('-top-'))!
  const middle = pointSeenFrom(topSpot, RING_MIDDLE)
  const homesHeading = headingBetween(
    positionManager.get(formation, contraryFollow),
    positionManager.get(formation, related(leadSpot, PARTNER)),
  )
  const towardsFollow = homesHeading + RING_TILT
  // The leads face out, with their partner on their right hand and the contrary follow on their left
  const facingOut = towardsFollow - 90
  const contraryPlace = placeInRing({ middle, radius: FOLLOW_DISTANCE }, towardsFollow + 180)
  const lead = placeInRing({ middle, radius: LEAD_DISTANCE }, facingOut)
  return {
    lead,
    facingOut,
    follow: placeInRing({ middle, radius: FOLLOW_DISTANCE }, towardsFollow),
    followFacing: towardsFollow + 180,
    /** Where the lead is after turning the contrary follow */
    leadAfterTurn: placeInRing({ middle: contraryPlace, radius: TURNED_DISTANCE }, headingBetween(contraryPlace, lead)),
  }
}

/** Turn your partner by the right into the ring, and dance two threes there */
const turnIntoRing = (dancer: Dancer): Action[] => {
  const spot = spotOf(dancer)
  const partnerSpot = related(spot, PARTNER)
  const isLead = getDanceMaster().isLead(spot)
  const { lead, follow, facingOut, followFacing } = placesInRing(isLead ? spot : partnerSpot)
  return [
    turnWith(dancer, dancerOn(partnerSpot), Turns.RIGHT, {
      beats: 4,
      degrees: 90,
      endAt: isLead ? lead : follow,
      otherEndAt: isLead ? follow : lead,
      endFacing: isLead ? facingOut : followFacing,
      // The leads cross on the way, so give them time to turn first
      movesLate: true,
    }),
    ...twoThreesSteps(isLead ? StepDirections.LEFT : StepDirections.RIGHT),
  ]
}

/** Once around by the left, nearly back to where they started, and turning out to their own partner on the way */
const turnContraryByTheLeft = (dancer: Dancer): Action[] => {
  const spot = spotOf(dancer)
  const contrarySpot = related(spot, CONTRARY)
  const isLead = getDanceMaster().isLead(spot)
  const own = placesInRing(isLead ? spot : related(spot, PARTNER))
  const others = placesInRing(isLead ? related(contrarySpot, PARTNER) : contrarySpot)
  const [endAt, otherEndAt, partnerEndAt]: Point[] = isLead
    ? [own.leadAfterTurn, others.follow, own.follow]
    : [own.follow, others.leadAfterTurn, own.leadAfterTurn]
  return [
    turnWith(dancer, dancerOn(contrarySpot), Turns.LEFT, {
      beats: 4,
      degrees: 360,
      endAt,
      otherEndAt,
      endFacing: headingBetween(endAt, partnerEndAt),
    }),
  ]
}

/**
 * Partners turn by the right into a ring with the contrary couple, where the leads stand back to back and the follows
 * face each other. Then the leads turn the contrary follow once by the left, and their partner by the right into place.
 */
export const backToBack = (): Promise<void> =>
  inParts('Back to Back', async (part) => {
    await part('turnIntoRing', () => perform(turnIntoRing, { title: '' }))
    await part('turnContraryByTheLeft', () => perform(turnContraryByTheLeft, { title: '' }))
    await part(turnPartnerIntoPlace)
  })

declareTraits([backToBack], MoveTraits.SPINS)
declareFormation([backToBack], Formations.EIGHT_HAND_SQUARE)
