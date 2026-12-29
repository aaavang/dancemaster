import { Directions, StepDirections } from '../../enums'
import { travel } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotAfterQuarters, spotOf } from '../core/spots'
import type { FaceTarget } from '../core/actions'
import type { LeftOrRight, WhosActive } from '../../types'

interface CrossOptions {
  title: string
  whosActive: WhosActive
  /** How far to the side of the middle to pass, in full-size pixels */
  passingDistance: number
  endFacing: FaceTarget
}

/** Dance across to the same place in the opposite couple, passing whoever comes the other way by one shoulder */
export const crossByTheShoulder = (
  shoulder: LeftOrRight,
  { title, whosActive, passingDistance, endFacing }: CrossOptions,
): Promise<void> =>
  perform(
    (dancer) => {
      const right = shoulder === StepDirections.RIGHT ? -passingDistance : passingDistance
      const end = positionManager.get(getDanceMaster().state.formation, spotAfterQuarters(dancer, Directions.RIGHT, 2))
      return [travel([pointSeenFrom(spotOf(dancer), { ahead: 0, right }), end], { beats: 4, endFacing })]
    },
    { title, whosActive },
  )
