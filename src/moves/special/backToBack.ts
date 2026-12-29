import { EndFacing, MoveTraits, Relationships, Role, StepDirections, Turns } from '../../enums'
import { face, orbit, together, travel, turn, walkTo } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import { forwardOffset, headingBetween, normalizeHeading } from '../core/turn'
import { twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Dancer, Point } from '../../types'

// Full-size pixels between the middle of a ring and the leads standing back to back in it
const BACK_TO_BACK_DISTANCE = 45
// How close the leads go around the contrary follow
const CIRCLING_DISTANCE = 90

const toward = (from: Point, to: Point, distance: number): Point => {
  const offset = forwardOffset(headingBetween(from, to), distance * positionManager.scaleFactor)
  return { x: from.x + offset.x, y: from.y + offset.y }
}

const between = (from: Point, to: Point, part: number): Point => ({
  x: from.x + (to.x - from.x) * part,
  y: from.y + (to.y - from.y) * part,
})

/** Where a lead stands in the ring, facing out, and where they leave the contrary follow to go home */
const planForLead = (home: Point, partner: Point, contrary: Point) => {
  const middle = between(partner, contrary, 0.5)
  // Their partner is on their right hand, and the contrary follow on their left
  const facingOut = normalizeHeading(headingBetween(middle, partner) - 90)
  const outwards = forwardOffset(facingOut, BACK_TO_BACK_DISTANCE * positionManager.scaleFactor)
  const inRing = { x: middle.x + outwards.x, y: middle.y + outwards.y }
  const leaveFrom = toward(contrary, home, CIRCLING_DISTANCE)
  const degrees = normalizeHeading(headingBetween(contrary, inRing) - headingBetween(contrary, leaveFrom))
  return { facingOut, inRing, leaveFrom, degrees }
}

const placeOf = (dancer: Dancer, ...path: (typeof Relationships.PARTNER | typeof Relationships.CONTRARY)[]): Point => {
  const danceMaster = getDanceMaster()
  const spot = path.reduce((from, next) => danceMaster.getPositionNameFromRelationship(from, next), spotOf(dancer))
  return positionManager.get(danceMaster.state.formation, spot)
}

/** Leads of the tops go past the other lead to get to the far side of the ring, so those take their places first */
const enterRing = (dancer: Dancer, partner: Point, { facingOut, inRing }: { facingOut: number; inRing: Point }): Action => {
  if (!spotOf(dancer).includes('-top-')) {
    return together([walkTo(inRing, { beats: 2.5 })], [face(facingOut, { beats: 4 })])
  }
  // The other lead ends up behind you
  const behind = forwardOffset(facingOut, 2 * BACK_TO_BACK_DISTANCE * positionManager.scaleFactor)
  const otherLead = { x: inRing.x - behind.x, y: inRing.y - behind.y }
  // Curve around your partner, then between the two of them, and around the other lead
  const beside = (from: Point, heading: number): Point => {
    const offset = forwardOffset(heading, CIRCLING_DISTANCE * positionManager.scaleFactor)
    return { x: from.x + offset.x, y: from.y + offset.y }
  }
  return travel(
    [
      beside(partner, headingBetween(partner, placeOf(dancer)) + 45),
      between(partner, otherLead, 0.5),
      beside(otherLead, facingOut + 45),
      inRing,
    ],
    { beats: 4, endFacing: facingOut },
  )
}

const leadActions = (dancer: Dancer): Action[] => {
  const [home, partner] = [placeOf(dancer), placeOf(dancer, Relationships.PARTNER)]
  const contrary = positionManager.get(getDanceMaster().state.formation, relatedSpot(dancer, Relationships.CONTRARY))
  const plan = planForLead(home, partner, contrary)
  return [
    enterRing(dancer, partner, plan),
    ...twoThreesSteps(StepDirections.LEFT),
    orbit(contrary, Turns.LEFT, plan.degrees, { beats: 4, endAt: plan.leaveFrom, faceToFace: true, byHand: true }),
    travel([home], { beats: 4, endFacing: EndFacing.CENTER }),
  ]
}

/** Follows stay in their places, looking across the ring and then at whoever goes around them */
const followActions = (dancer: Dancer): Action[] => {
  const { CONTRARY, PARTNER } = Relationships
  const place = placeOf(dancer)
  const otherFollow = placeOf(dancer, CONTRARY, PARTNER)
  const { inRing, degrees } = planForLead(placeOf(dancer, CONTRARY), otherFollow, place)
  return [
    face(headingBetween(place, otherFollow), { beats: 4 }),
    ...twoThreesSteps(StepDirections.RIGHT),
    face(headingBetween(place, inRing) - degrees / 4, { beats: 1 }),
    turn(Turns.LEFT, (degrees * 3) / 4, { beats: 3 }),
    face(EndFacing.CENTER, { beats: 4 }),
  ]
}

/**
 * In rings with the contrary couple, the leads stand back to back and the follows face each other. Then the leads let
 * go of their partner, go around the contrary follow by the left, and come home.
 */
export const backToBack = (): Promise<void> =>
  perform((dancer) => (isActive(dancer, Role.LEAD) ? leadActions(dancer) : followActions(dancer)), { title: 'Back to Back' })

declareTraits([backToBack], MoveTraits.SPINS)
