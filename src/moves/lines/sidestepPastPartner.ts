import { Formations, StepDirections, Turns } from '../../enums'
import { face, together, travel, turn } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { placeOf } from '../core/floor'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { twoThreesSteps } from '../steps/shared'
import type { Point } from '../../types'

// How far each partner is to the side of the line between their places, in full-size pixels
const PASSING_DISTANCE = 36

/** Turn left, sidestep to the right past your partner, face to face, and come back the same way */
export const sidestepPastPartner = (): Promise<void> =>
  perform(
    (dancer) => {
      const home = placeOf(dancer)
      const { setCenter, scaleFactor } = positionManager
      const forward = Math.sign(setCenter.y - home.y)
      // Forward is 1 going down the screen. Behind you once you have turned left is to your right now.
      const across = (y: number): Point => ({
        x: home.x - forward * PASSING_DISTANCE * scaleFactor,
        y: setCenter.y + y * (home.y - setCenter.y),
      })
      const threes = twoThreesSteps(StepDirections.RIGHT)
      return [
        together(
          [travel([across(0.4), across(-0.4), { x: home.x, y: 2 * setCenter.y - home.y }], { beats: 4, keepFacing: true })],
          [turn(Turns.LEFT, 90, { beats: 1 })],
        ),
        ...threes,
        travel([across(-0.4), across(0.4), home], { beats: 4, keepFacing: true }),
        ...threes.slice(0, 2),
        together([...threes.slice(2)], [face(home.rotation, { beats: 2 })]),
      ]
    },
    { title: 'Sidestep Through' },
  )

declareFormation(
  [sidestepPastPartner],
  Formations.THREE_COUPLE_LINES, Formations.TWO_COUPLE_LINES, Formations.ALTERNATING_LINES,
)
