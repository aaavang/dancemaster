import { Formations, StepDirections } from '../../enums'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { inParts } from '../core/parts'
import { risingStep } from '../theatrical/risingStep'
import { FOURS_DISTANCE, FOURS_SPACING, bothLines } from './line'
import type { Action } from '../core/actions'
import type { Line } from './line'
import type { Dancer, LeftOrRight } from '../../types'

// How far the two couples of a line are to either side of it as they pass, in full-size pixels
const PASSING_DISTANCE = 43

/** The couples in each line change places, or change back. Whoever goes to their right passes behind. */
const changePlaces = (lines: Line[], direction: LeftOrRight): Promise<void> =>
  performParts(lines.flatMap(({ dancers, at }) => dancers.map((dancer, i): [Dancer, Action[]] => {
    const isLeftCouple = i < 2
    const homeX = (i - 1.5) * FOURS_SPACING
    const awayX = homeX + (isLeftCouple ? 2 : -2) * FOURS_SPACING
    // The couple on the left start by going to their right
    const [from, to] = direction === StepDirections.RIGHT ? [homeX, awayX] : [awayX, homeX]
    const ahead = -FOURS_DISTANCE + (to > from ? -PASSING_DISTANCE : PASSING_DISTANCE)
    const partOfTheWay = (part: number) => from + (to - from) * part
    return [dancer, [
      travel([at(ahead, partOfTheWay(0.25)), at(ahead, partOfTheWay(0.75)), at(-FOURS_DISTANCE, to)], {
        beats: 4,
        keepFacing: true,
      }),
    ]]
  })))

/** Couples sidestep past the other couple in their line, dance the rising step, and sidestep back for another */
export const couplesSidestepAcross = (): Promise<void> =>
  inParts('Sides', async (part) => {
    // Everyone goes back to where they started, so remember who that was
    const lines = bothLines()
    await part('changePlacesToTheRight', () => changePlaces(lines, StepDirections.RIGHT))
    await part(risingStep)
    await part('changePlacesToTheLeft', () => changePlaces(lines, StepDirections.LEFT))
    await part(risingStep)
  })

declareFormation([couplesSidestepAcross], Formations.FOUR_FACING_FOUR)
