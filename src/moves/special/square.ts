import { Formations, MoveTraits, Relationships, StepDirections, Turns } from '../../enums'
import { together, turn, walkTo } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { bulgeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'
import { twoThreesSteps } from '../steps/shared'

// How far dancers curve to pass each other, in full-size pixels. The ones on the inside have others beside them.
const BEHIND = 48
const IN_FRONT = 34

/**
 * Two couples sidestep around the four sides of a square, looking in, with two threes in every corner. The leads go to
 * their right behind the follows, and the follows to their left.
 */
export const square = (): Promise<void> =>
  inParts('Square', async (part) => {
    for (const next of [Relationships.PARTNER, Relationships.OPPOSITE, Relationships.PARTNER, Relationships.OPPOSITE]) {
      await part('nextSideOfTheSquare', () => perform(
        (dancer) => {
          const danceMaster = getDanceMaster()
          const { formation } = danceMaster.state
          const isLead = danceMaster.isLead(dancer.role)
          const from = positionManager.get(formation, dancer.currentNamedPosition)
          const to = positionManager.get(formation, relatedSpot(dancer, next))
          return [
            // Behind is on your right as you go to your right, and in front is on your right as you go to your left
            walkTo(to, { beats: 4, veer: Turns.RIGHT, bulge: bulgeOf(isLead ? BEHIND : IN_FRONT, from, to) }),
            // Look in from the next side of the square
            together(
              twoThreesSteps(isLead ? StepDirections.RIGHT : StepDirections.LEFT),
              [turn(isLead ? Turns.LEFT : Turns.RIGHT, 90, { beats: 2 })],
            ),
          ]
        },
        { title: '' },
      ))
    }
  })

declareTraits([square], MoveTraits.SPINS)
declareFormation([square], Formations.TWO_FACING_TWO)
