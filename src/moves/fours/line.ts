import { NUMBERED_COUPLES } from '../core/places'
import { floorPoint, placeOf } from '../core/floor'
import { dancerOn } from '../core/spots'
import type { Dancer, Point } from '../../types'

/** How far dancers in a line stand from each other, and from the middle of the set */
export const FOURS_SPACING = 150
export const FOURS_DISTANCE = 150

/** Two couples in a line, facing two others. */
export interface Line {
  /** From their left to their right */
  dancers: Dancer[]
  /** A point in full-size pixels from the middle of the set, as they see it from their places at `ahead` -150 */
  at: (ahead: number, right: number) => Point
  /** The way they look, straight ahead */
  heading: number
}

const lineOf = (leftCouple: number, rightCouple: number): Line => {
  const dancers = [leftCouple, rightCouple].flatMap((couple) => NUMBERED_COUPLES[couple - 1].map(dancerOn))
  const heading = placeOf(dancers[0]).rotation
  // Straight ahead is down the screen for the line at the top
  const down = heading === 0 ? 1 : -1
  return { dancers, at: (ahead, right) => floorPoint(-down * right, down * ahead), heading }
}

/** The line at the top and the one at the bottom, by who is in their places now */
export const bothLines = (): [Line, Line] => [lineOf(1, 2), lineOf(3, 4)]
