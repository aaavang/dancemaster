import { Formations, MoveTraits, Turns } from '../../enums'
import { starAndBack } from '../circle/star'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { floorPoint } from '../core/floor'
import { FOURS_SPACING, bothLines } from './line'

const [RADIUS_OF_FOUR, RADIUS_OF_TWO] = [75, 41]

/** The four in the middle give hands across, while those at the ends turn whoever is across from them. Then back again. */
export const foursHandsAcross = (): Promise<void> => {
  const [top, bottom] = bothLines()
  const outside = 1.5 * FOURS_SPACING
  const star = (dancers: typeof top.dancers, x: number, radius: number) =>
    starAndBack(dancers, { middle: floorPoint(x, 0), radius }, Turns.RIGHT)
  return performParts([
    ...star([top.dancers[1], top.dancers[2], bottom.dancers[1], bottom.dancers[2]], 0, RADIUS_OF_FOUR),
    // The left of the line at the top is on the right as seen on screen
    ...star([top.dancers[0], bottom.dancers[3]], outside, RADIUS_OF_TWO),
    ...star([top.dancers[3], bottom.dancers[0]], -outside, RADIUS_OF_TWO),
  ], { title: 'Hands Across' })
}

declareTraits([foursHandsAcross], MoveTraits.SPINS)
declareFormation([foursHandsAcross], Formations.FOUR_FACING_FOUR)
