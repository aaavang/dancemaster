import { Couples, EndFacing, Formations, MoveTraits, Positions, Relationships, Turns } from '../../enums'
import { face, together, travel, walkTo, wait } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom } from '../core/spots'
import { turnWith } from '../partner/turnWith'
import { risingStep } from '../theatrical/risingStep'
import { isActive } from '../core/isActive'
import { inParts } from '../core/parts'
import type { Dancer, Point } from '../../types'

// Rows of the line behind the first tops, who end up facing out where they stand
const ROWS = [Couples.FIRST_TOPS, Couples.FIRST_SIDES, Couples.SECOND_SIDES, Couples.SECOND_TOPS]

// In full-size pixels, as seen from the back of the line, facing the way it does
const ROW_LENGTH = 400 / 3
const FROM_MIDDLE = 75
const OUTSIDE_LINE = 200
const END_OF_LINE = 200

const { FIRST_TOPS } = Couples

/** A point in the room, seen looking up from the back of the line */
const inLine = (ahead: number, right: number): Point => pointSeenFrom(Positions.SECOND_TOP_LEAD, { ahead, right })

const rowOf = (dancer: Dancer) => ROWS.findIndex((couple) => isActive(dancer, couple))
/** Leads are on the left of the line and follows on the right */
const sideOf = (dancer: Dancer) => (getDanceMaster().isLead(dancer.role) ? -1 : 1)
const placeInLine = (dancer: Dancer): Point =>
  inLine(END_OF_LINE - rowOf(dancer) * ROW_LENGTH, sideOf(dancer) * FROM_MIDDLE)

const partnerOf = (dancer: Dancer): Dancer => {
  const danceMaster = getDanceMaster()
  return danceMaster.state.dancers[danceMaster.getPositionNameFromRelationship(dancer.role, Relationships.PARTNER)]
}

/** The first tops turn halfway to face out, and the others line up behind them */
const formLine = (): Promise<void> =>
  perform(
    (dancer) => {
      const endFacing = positionManager.get(getDanceMaster().state.formation, Positions.SECOND_TOP_LEAD).rotation
      const endAt = placeInLine(dancer)
      if (isActive(dancer, FIRST_TOPS)) {
        const partner = partnerOf(dancer)
        const otherEndAt = placeInLine(partner)
        return [turnWith(dancer, partner, Turns.RIGHT, { beats: 4, degrees: 180, endAt, otherEndAt, endFacing })]
      }
      return [travel([endAt], { beats: 4, endFacing })]
    },
    { title: '' },
  )

/**
 * Partners turn away from each other at the front, lead down the outside, and come back up the middle. Everyone
 * follows the same loop, so it takes them back to where they were.
 */
const leadAroundTheLine = (): Promise<void> =>
  perform(
    (dancer) => {
      const side = sideOf(dancer)
      const place = placeInLine(dancer)
      const rowsBehind = Array.from({ length: ROWS.length }, (_, row) => END_OF_LINE - row * ROW_LENGTH)
      const inside = rowsBehind.map((ahead) => ({ ahead, right: FROM_MIDDLE }))
      const outside = rowsBehind.map((ahead) => ({ ahead, right: OUTSIDE_LINE }))
      const row = rowOf(dancer)
      const loop = [
        ...inside.slice(0, row).reverse(),
        ...outside,
        ...inside.slice(row + 1).reverse(),
      ]
      return [travel([...loop.map(({ ahead, right }) => inLine(ahead, right * side)), place], { beats: 12 })]
    },
    { title: '' },
  )

const facePartnerInLine = (): Promise<void> =>
  perform(
    (dancer) => [
      together([wait(4)], [
        face(positionManager.get(getDanceMaster().state.formation, Positions.SECOND_TOP_LEAD).rotation -
          sideOf(dancer) * 90, { beats: 2 }),
      ]),
    ],
    { title: '' },
  )

const homeOf = (dancer: Dancer): Point => positionManager.get(getDanceMaster().state.formation, dancer.role)

/** Couples spread out to their own side of the set before they swing, still facing each other */
const spreadOut = (): Promise<void> =>
  perform(
    (dancer) => {
      const [place, partnerPlace] = [placeInLine(dancer), placeInLine(partnerOf(dancer))]
      const [home, partnerHome] = [homeOf(dancer), homeOf(partnerOf(dancer))]
      return [
        walkTo({
          x: place.x + (home.x + partnerHome.x - place.x - partnerPlace.x) / 2,
          y: place.y + (home.y + partnerHome.y - place.y - partnerPlace.y) / 2,
        }, { beats: 2 }),
      ]
    },
    { title: '' },
  )

const swingHome = (): Promise<void> =>
  perform(
    (dancer) => {
      const partner = partnerOf(dancer)
      return [
        turnWith(dancer, partner, Turns.RIGHT, {
          beats: 6,
          degrees: 450,
          endAt: homeOf(dancer),
          otherEndAt: homeOf(partner),
          endFacing: EndFacing.CENTER,
        }),
      ]
    },
    { title: '' },
  )

/** Everyone swings into line behind the first tops, who lead them around and back. Then couples swing home. */
export const swingIntoLine = (): Promise<void> =>
  inParts('Swing into Line', async (part) => {
    await part(formLine)
    await part(leadAroundTheLine)
    await part(facePartnerInLine)
    await part(risingStep)
    await part(spreadOut)
    await part(swingHome)
  })

declareTraits([swingIntoLine], MoveTraits.SPINS)

declareFormation([swingIntoLine], Formations.EIGHT_HAND_SQUARE)
