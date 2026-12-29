import { Formations, Positions } from '../../enums'
import type { Formation, Point, Pose, Position } from '../../types'

/** Where everyone starts in a formation, in full-size pixels from the middle of the set to the middle of the dancer */
export type Places = Partial<Record<Position, Pose>>

const [DOWN, LEFT, UP, RIGHT] = [0, 90, 180, 270]

/** The lead's and follow's position of each couple in the formations that number them */
export const NUMBERED_COUPLES: readonly (readonly [lead: Position, follow: Position])[] = [
  [Positions.COUPLE_1_LEAD, Positions.COUPLE_1_FOLLOW],
  [Positions.COUPLE_2_LEAD, Positions.COUPLE_2_FOLLOW],
  [Positions.COUPLE_3_LEAD, Positions.COUPLE_3_FOLLOW],
  [Positions.COUPLE_4_LEAD, Positions.COUPLE_4_FOLLOW],
  [Positions.COUPLE_5_LEAD, Positions.COUPLE_5_FOLLOW],
  [Positions.COUPLE_6_LEAD, Positions.COUPLE_6_FOLLOW],
  [Positions.COUPLE_7_LEAD, Positions.COUPLE_7_FOLLOW],
  [Positions.COUPLE_8_LEAD, Positions.COUPLE_8_FOLLOW],
]

const topsAt = (distance: number): Places => ({
  [Positions.FIRST_TOP_LEAD]: { x: 75, y: -distance, rotation: DOWN },
  [Positions.FIRST_TOP_FOLLOW]: { x: -75, y: -distance, rotation: DOWN },
  [Positions.SECOND_TOP_LEAD]: { x: -75, y: distance, rotation: UP },
  [Positions.SECOND_TOP_FOLLOW]: { x: 75, y: distance, rotation: UP },
})

const sidesAt = (distance: number): Places => ({
  [Positions.FIRST_SIDE_LEAD]: { x: distance, y: 75, rotation: LEFT },
  [Positions.FIRST_SIDE_FOLLOW]: { x: distance, y: -75, rotation: LEFT },
  [Positions.SECOND_SIDE_LEAD]: { x: -distance, y: -75, rotation: RIGHT },
  [Positions.SECOND_SIDE_FOLLOW]: { x: -distance, y: 75, rotation: RIGHT },
})

/** How far two couples facing each other stand from the middle of the set, without any couples at their sides */
export const TWO_COUPLES_DISTANCE = 140

/** How far partners in two lines stand from the line down the middle */
export const LINE_DISTANCE = 125

/** How far partners holding both hands stand from the point between them */
export const HOLDING_HANDS_DISTANCE = 41

/** How far apart neighbours in a line of this many are */
export const lineSpacing = (numCouples: number): number => {
  if (numCouples > 5) return 132
  // Room for partners to pass between their neighbours
  if (numCouples === 3) return 165
  if (numCouples === 5) return 158
  // Room to swing around the next couple
  return numCouples === 4 ? 175 : 145
}

/**
 * Partners face each other in two lines, with couple 1 at the top of the room. That's on the left, so there is space for
 * long lines. Leads have their left side to it. With `firstOnRight` it's the other way around. In `alternating` lines,
 * the even couples have changed places.
 */
const lines = (numCouples: number, { alternating = false, firstOnRight = false } = {}): Places => {
  const places: Places = {}
  NUMBERED_COUPLES.slice(0, numCouples).forEach(([lead, follow], i) => {
    const x = (firstOnRight ? -1 : 1) * (i - (numCouples - 1) / 2) * lineSpacing(numCouples)
    const isSwapped = alternating && i % 2 === 1
    const [bottom, top] = isSwapped ? [follow, lead] : [lead, follow]
    places[bottom] = { x, y: LINE_DISTANCE, rotation: UP }
    places[top] = { x, y: -LINE_DISTANCE, rotation: DOWN }
  })
  return places
}

/**
 * Evenly spaced around a ring, facing in, with every follow on her partner's right. The couples are listed
 * anticlockwise, and the middle of the first one is at the heading `start` from the middle of the set.
 */
const ring = (couples: number[], radius: number, start: number): Places => {
  const places: Places = {}
  const degreesApart = 180 / couples.length
  couples.forEach((couple, i) => {
    const middle = start - 2 * i * degreesApart
    const [lead, follow] = NUMBERED_COUPLES[couple - 1]
    const at = (heading: number): Pose => {
      const radians = (heading * Math.PI) / 180
      const { x, y }: Point = { x: -Math.sin(radians) * radius, y: Math.cos(radians) * radius }
      return { x, y, rotation: (((heading + 180) % 360) + 360) % 360 }
    }
    places[lead] = at(middle + degreesApart / 2)
    places[follow] = at(middle - degreesApart / 2)
  })
  return places
}

/** Two lines of two couples facing each other, all with their partner on their right */
const fourFacingFour: Places = {
  [Positions.COUPLE_1_LEAD]: { x: 225, y: -150, rotation: DOWN },
  [Positions.COUPLE_1_FOLLOW]: { x: 75, y: -150, rotation: DOWN },
  [Positions.COUPLE_2_LEAD]: { x: -75, y: -150, rotation: DOWN },
  [Positions.COUPLE_2_FOLLOW]: { x: -225, y: -150, rotation: DOWN },
  [Positions.COUPLE_3_LEAD]: { x: -225, y: 150, rotation: UP },
  [Positions.COUPLE_3_FOLLOW]: { x: -75, y: 150, rotation: UP },
  [Positions.COUPLE_4_LEAD]: { x: 75, y: 150, rotation: UP },
  [Positions.COUPLE_4_FOLLOW]: { x: 225, y: 150, rotation: UP },
}

/** Two trios facing each other. Left and right are the dancers' own. */
const threeFacingThree: Places = {
  [Positions.TOP_LEFT]: { x: 155, y: -150, rotation: DOWN },
  [Positions.TOP_CENTER]: { x: 0, y: -150, rotation: DOWN },
  [Positions.TOP_RIGHT]: { x: -155, y: -150, rotation: DOWN },
  [Positions.BOTTOM_LEFT]: { x: -155, y: 150, rotation: UP },
  [Positions.BOTTOM_CENTER]: { x: 0, y: 150, rotation: UP },
  [Positions.BOTTOM_RIGHT]: { x: 155, y: 150, rotation: UP },
}

export const PLACES: Record<Formation, Places> = {
  [Formations.EIGHT_HAND_SQUARE]: { ...topsAt(200), ...sidesAt(200) },
  // The sides' places are for circling around the set
  [Formations.TWO_FACING_TWO]: { ...topsAt(TWO_COUPLES_DISTANCE), ...sidesAt(TWO_COUPLES_DISTANCE) },
  [Formations.THREE_FACING_THREE]: threeFacingThree,
  [Formations.FOUR_FACING_FOUR]: fourFacingFour,
  [Formations.TWO_COUPLE_LINES]: lines(2),
  [Formations.THREE_COUPLE_LINES]: lines(3, { firstOnRight: true }),
  [Formations.FIVE_COUPLE_LINES]: lines(5),
  [Formations.SIX_COUPLE_LINES]: lines(6),
  [Formations.ALTERNATING_LINES]: lines(4, { alternating: true }),
  [Formations.THREE_COUPLE_RING]: ring([1, 3, 2], 150, DOWN),
  [Formations.SIX_COUPLE_RING]: ring([1, 2, 3, 4, 5, 6], 265, UP),
  [Formations.EIGHT_COUPLE_RING]: ring([1, 5, 4, 8, 2, 6, 3, 7], 275, UP),
}
