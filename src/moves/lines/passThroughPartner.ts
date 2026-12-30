import { Formations, Turns } from '../../enums'
import { travel, turn } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { placeOf } from '../core/floor'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { poseOf } from '../core/whereabouts'
import type { Point } from '../../types'

// How far each partner keeps to their left, in full-size pixels
const PASSING_DISTANCE = 36

/** The lines go through each other, right shoulder to right, and turn right to face back */
export const passThroughPartner = (): Promise<void> =>
  perform(
    (dancer) => {
      const { setCenter, scaleFactor } = positionManager
      const here = placeOf(dancer)
      const y = poseOf(dancer).y
      const forward = Math.sign(setCenter.y - y)
      const across = (part: number): Point => ({
        x: here.x + forward * PASSING_DISTANCE * scaleFactor,
        y: setCenter.y + part * (y - setCenter.y),
      })
      return [
        travel([across(0.35), across(-0.35), { x: here.x, y: 2 * setCenter.y - y }], {
          beats: 5,
          endFacing: forward > 0 ? 0 : 180,
        }),
        turn(Turns.RIGHT, 180, { beats: 3 }),
      ]
    },
    { title: 'Pass Through' },
  )

declareFormation([passThroughPartner], Formations.FIVE_COUPLE_LINES, Formations.ALTERNATING_LINES)
