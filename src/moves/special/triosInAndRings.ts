import { Couples, Formations, MoveTraits, Relationships, Role, StepDirections, Turns } from '../../enums'
import { face, orbit, step, together, travel, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { inParts } from '../core/parts'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom } from '../core/spots'
import { headingBetween } from '../core/turn'
import { titleFor } from '../core/title'
import { twoThreesSteps } from '../steps/shared'
import type { Action } from '../core/actions'
import type { Group } from '../core/title'
import type { Dancer, Point } from '../../types'

// Everything here is in full-size pixels, measured from the middle of the set. `out` is along the diagonal the trio
// dance on, and `side` is across it, towards the lead's partner.

const BESIDE_LEAD = 87
const MEETING_DISTANCE = 64
const RETIRED_DISTANCE = 187

const RING_OF_THREE = { out: 135, side: 0, radius: 56 }
const RING_OF_FOUR = { out: 125, side: -45, radius: 62 }
// Angles in a ring, starting outwards and going towards the lead's partner. That's anticlockwise from above.
const IN_RING_OF_THREE = { lead: 0, partner: 120, corner: -120 }
const IN_RING_OF_FOUR = { lead: 75, partner: 165, corner: -15, cornersPartner: -105 }
// To where the corner's partner can come in between the two follows
const DEGREES_LEFT = 300
// Until partners are together on their own side
const DEGREES_RIGHT = 330

interface Trio {
  lead: Dancer
  partner: Dancer
  corner: Dancer
  /** Left out, until they are taken into the ring */
  cornersPartner: Dancer
  at: (out: number, side: number) => Point
}

const trioOf = (lead: Dancer): Trio => {
  const danceMaster = getDanceMaster()
  const { dancers } = danceMaster.state
  const related = (dancer: Dancer, relationship: (typeof Relationships)[keyof typeof Relationships]) =>
    dancers[danceMaster.getPositionNameFromRelationship(dancer.role, relationship)]
  const corner = related(lead, Relationships.CORNER)
  return {
    lead,
    partner: related(lead, Relationships.PARTNER),
    corner,
    cornersPartner: related(corner, Relationships.PARTNER),
    // Between your own couple and the one on your left
    at: (out, side) => pointSeenFrom(lead.role, {
      ahead: -(out + side) * Math.SQRT1_2,
      right: (side - out) * Math.SQRT1_2,
    }),
  }
}

type Ring = typeof RING_OF_THREE

const middleOf = ({ at }: Trio, ring: Ring): Point => at(ring.out, ring.side)

const inRing = ({ at }: Trio, { out, side, radius }: Ring, degrees: number): Point => {
  const radians = (degrees * Math.PI) / 180
  return at(out + radius * Math.cos(radians), side + radius * Math.sin(radians))
}

/** Go to a point and finish looking at the middle of a ring */
const goIntoRing = (point: Point, middle: Point, beats: number): Action =>
  together(
    [travel([point], { beats, keepFacing: true })],
    [face(headingBetween(point, middle), { beats })],
  )

/** A lead between two follows, all facing the middle of the set, advance and retire twice and make a ring */
const advanceTwice = (trio: Trio): [Dancer, Action[]][] => {
  const { lead, partner, corner, at } = trio
  const facing = headingBetween(at(1, 0), at(0, 0))
  const retiring = RETIRED_DISTANCE - MEETING_DISTANCE
  const dance = (dancer: Dancer, side: number, ringDegrees: number): [Dancer, Action[]] => [dancer, [
    together(
      [travel([at(MEETING_DISTANCE, side)], { beats: 4, keepFacing: true })],
      [face(facing, { beats: 1 })],
    ),
    step(StepDirections.BACK, retiring, { beats: 4 }),
    step(StepDirections.FORWARD, retiring, { beats: 4 }),
    goIntoRing(inRing(trio, RING_OF_THREE, ringDegrees), middleOf(trio, RING_OF_THREE), 4),
  ]]
  return [
    dance(lead, 0, IN_RING_OF_THREE.lead),
    dance(partner, BESIDE_LEAD, IN_RING_OF_THREE.partner),
    dance(corner, -BESIDE_LEAD, IN_RING_OF_THREE.corner),
  ]
}

/** Around to the left in the ring, take in the corner's partner on the second three, and around to the right */
const ringLeftAndRight = (trio: Trio): [Dancer, Action[]][] => {
  const { lead, partner, corner, cornersPartner } = trio
  const middle = middleOf(trio, RING_OF_FOUR)
  const [first, second] = [twoThreesSteps(StepDirections.LEFT).slice(0, 2), twoThreesSteps(StepDirections.RIGHT)]
  const intoRing = (degrees: number, beats: number) => goIntoRing(inRing(trio, RING_OF_FOUR, degrees), middle, beats)
  const toTheRight = [orbit(middle, Turns.LEFT, DEGREES_RIGHT, { beats: 4 }), ...second]
  const inBoth = (dancer: Dancer, degrees: number): [Dancer, Action[]] => [dancer, [
    orbit(middleOf(trio, RING_OF_THREE), Turns.RIGHT, DEGREES_LEFT, { beats: 4 }),
    ...first,
    intoRing(degrees, 2),
    ...toTheRight,
  ]]
  return [
    inBoth(lead, IN_RING_OF_FOUR.lead),
    inBoth(partner, IN_RING_OF_FOUR.partner),
    inBoth(corner, IN_RING_OF_FOUR.corner),
    [cornersPartner, [
      wait(6),
      intoRing(IN_RING_OF_FOUR.cornersPartner, 2),
      ...toTheRight,
    ]],
  ]
}

/**
 * Two leads take their partner and the follow on their left in and out twice on the diagonal. Each trio goes around to
 * the left in a ring, takes in the lead who was left out, and goes around to the right. The couples are then ready to
 * dance around each other.
 */
const triosInAndRings = (couples: Group): Promise<void> =>
  inParts(titleFor(couples, 'Leads Take Trios In'), async (part) => {
    const leads = Object.values(getDanceMaster().state.dancers).filter((d) => isActive(d, [couples, Role.LEAD]))
    const trios = leads.map(trioOf)
    await part('advanceTwice', () => performParts(trios.flatMap(advanceTwice)))
    await part('ringLeftAndRight', () => performParts(trios.flatMap(ringLeftAndRight)))
  })

export const topLeadsTriosInAndRings = (): Promise<void> => triosInAndRings(Couples.TOPS)
export const sideLeadsTriosInAndRings = (): Promise<void> => triosInAndRings(Couples.SIDES)

declareTraits([topLeadsTriosInAndRings, sideLeadsTriosInAndRings], MoveTraits.SPINS, MoveTraits.LEAVES_SPOT)

declareFormation([topLeadsTriosInAndRings, sideLeadsTriosInAndRings], Formations.EIGHT_HAND_SQUARE)
