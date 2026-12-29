import { EndFacing, Formations, MoveTraits, Relationships, Role, Turns } from '../../enums'
import { headerManager } from '../../header'
import { face, together, travel, walkTo } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, pointSeenFrom, spotAcross, spotOf } from '../core/spots'
import { headingBetween } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import type { Action, FaceTarget } from '../core/actions'
import type { Dancer, LeftOrRight, Point, Position } from '../../types'

// Everything here is in full-size pixels from the middle of the set, as seen from the lead's place he starts from.
// That's at `ahead` -200, `right` -75, and the follow straight across from there is at `ahead` 200, `right` -75.
const IN_FRONT_OF_FOLLOW = { ahead: 110, right: -75 }
/** Three quarters of the way around the corner, with the lead on his way home */
const CORNER_TURNED = { lead: { ahead: 155, right: -120 }, follow: { ahead: 155, right: -30 } }
/** Where the lead meets his partner, as seen from home */
const MEETING_PARTNER = { lead: { ahead: -126, right: 11 }, follow: { ahead: -190, right: 75 } }

const CROSSING_BEATS = 4

/** Everyone a lead dances with, and the places he goes to */
interface Part {
  lead: Dancer
  partner: Dancer
  opposite: Dancer
  /** The follow of the couple on his right */
  contrary: Dancer
  /** The follow of the couple on his left */
  corner: Dancer
  home: Position
  partnersHome: Position
  besideOpposite: Position
  besideContrary: Position
}

const placeOf = (spot: Position): Point => positionManager.get(getDanceMaster().state.formation, spot)

const partOf = (lead: Dancer): Part => {
  const danceMaster = getDanceMaster()
  const partnerOf = (spot: Position) => danceMaster.getPositionNameFromRelationship(spot, Relationships.PARTNER)
  const home = spotOf(lead)
  const corner = dancerOn(danceMaster.getPositionNameFromRelationship(home, Relationships.CORNER))
  const besideOpposite = spotAcross(lead)
  const contrarySpot = spotAcross(corner)
  return {
    lead,
    partner: dancerOn(partnerOf(home)),
    partnersHome: partnerOf(home),
    opposite: dancerOn(partnerOf(besideOpposite)),
    contrary: dancerOn(contrarySpot),
    corner,
    home,
    besideOpposite,
    besideContrary: partnerOf(contrarySpot),
  }
}

interface Ending {
  at: Point
  facing: FaceTarget
}

/** A lead and a follow turn each other from wherever they are */
const turnEachOther = (
  [lead, follow]: [Dancer, Dancer],
  hand: LeftOrRight,
  { beats, degrees, leadEnds, followEnds, lookOnwardsAfter }: {
    beats: number
    degrees: number
    leadEnds: Ending
    followEnds: Ending
    lookOnwardsAfter?: number
  },
): [Dancer, Action[]][] => {
  const turnFor = (dancer: Dancer, other: Dancer, ending: Ending, otherEnding: Ending): [Dancer, Action[]] => [
    dancer,
    [turnWith(dancer, other, hand, {
      beats, degrees, endAt: ending.at, otherEndAt: otherEnding.at, endFacing: ending.facing, lookOnwardsAfter,
    })],
  ]
  return [turnFor(lead, follow, leadEnds, followEnds), turnFor(follow, lead, followEnds, leadEnds)]
}

const goStraightAcross = (parts: Part[], from: (part: Part) => Position): Promise<void> =>
  performParts(parts.map((part) => [
    part.lead,
    [walkTo(pointSeenFrom(from(part), IN_FRONT_OF_FOLLOW), { beats: CROSSING_BEATS, bulge: 0 })],
  ]))

/**
 * Five quarters by the left, into the opposite lead's place. After three quarters everyone looks at who they turn next:
 * the leads at their contrary, and the follows at the lead who is coming to them.
 */
const turnOpposite = (parts: Part[]): Promise<void> =>
  performParts(parts.flatMap(({ lead, opposite, contrary, besideOpposite }) => {
    const [leadAt, followAt] = [placeOf(besideOpposite), placeOf(spotOf(opposite))]
    const nextLead = parts.find((part) => part.contrary === opposite)!
    return turnEachOther([lead, opposite], Turns.LEFT, {
      beats: 6,
      degrees: 450,
      lookOnwardsAfter: 270,
      leadEnds: { at: leadAt, facing: headingBetween(leadAt, placeOf(spotOf(contrary))) },
      followEnds: { at: followAt, facing: headingBetween(followAt, placeOf(nextLead.besideOpposite)) },
    })
  }))

const turnContraryIntoPlace = (parts: Part[]): Promise<void> =>
  performParts(parts.flatMap(({ lead, contrary, besideContrary }) =>
    turnEachOther([lead, contrary], Turns.RIGHT, {
      beats: 6,
      degrees: 225,
      leadEnds: { at: placeOf(besideContrary), facing: EndFacing.CENTER },
      followEnds: { at: placeOf(spotOf(contrary)), facing: EndFacing.CENTER },
    })))

const turnCorner = (parts: Part[]): Promise<void> =>
  performParts(parts.flatMap(({ lead, corner, home, besideContrary }) => {
    const [leadAt, followAt] = [CORNER_TURNED.lead, CORNER_TURNED.follow].map((point) => pointSeenFrom(besideContrary, point))
    return turnEachOther([lead, corner], Turns.LEFT, {
      beats: 4,
      degrees: 270,
      leadEnds: { at: leadAt, facing: headingBetween(leadAt, pointSeenFrom(home, MEETING_PARTNER.lead)) },
      followEnds: { at: followAt, facing: EndFacing.CENTER },
    })
  }))

/** The follows look at their partner as he comes, so they don't have to turn as far with him */
const goToPartner = (parts: Part[]): Promise<void> =>
  performParts(parts.flatMap(({ lead, partner, home }): [Dancer, Action[]][] => {
    const [leadAt, followAt] = [MEETING_PARTNER.lead, MEETING_PARTNER.follow].map((point) => pointSeenFrom(home, point))
    return [
      [lead, [travel([leadAt], { beats: 3, endFacing: headingBetween(leadAt, followAt) })]],
      [partner, [
        together(
          [travel([followAt], { beats: 3, keepFacing: true })],
          [face(headingBetween(followAt, leadAt), { beats: 2 })],
        ),
      ]],
    ]
  }))

const turnPartnerIntoPlace = (parts: Part[]): Promise<void> =>
  performParts(parts.flatMap(({ lead, partner, home, partnersHome }) =>
    turnEachOther([lead, partner], Turns.RIGHT, {
      beats: 5,
      degrees: 315,
      leadEnds: { at: placeOf(home), facing: EndFacing.CENTER },
      followEnds: { at: placeOf(partnersHome), facing: EndFacing.CENTER },
    })))

/**
 * All four leads go straight across to the opposite follow and turn her one and a quarter times by the left, into the
 * opposite lead's place. They turn their contrary by the right, into the lead's place beside her. From there they go
 * straight across to their corner, turn her three quarters by the left, and turn their partner into place at home.
 */
export const skipAcrossTogether = (): Promise<void> =>
  headerManager.keepTitle('Skip Across', async () => {
    const parts = Object.values(getDanceMaster().state.dancers).filter((dancer) => isActive(dancer, Role.LEAD)).map(partOf)
    await goStraightAcross(parts, ({ home }) => home)
    await turnOpposite(parts)
    await turnContraryIntoPlace(parts)
    await goStraightAcross(parts, ({ besideContrary }) => besideContrary)
    await turnCorner(parts)
    await goToPartner(parts)
    await turnPartnerIntoPlace(parts)
  })

declareTraits([skipAcrossTogether], MoveTraits.SPINS)

declareFormation([skipAcrossTogether], Formations.EIGHT_HAND_SQUARE)
