import { orbit } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import type { EndFacingType, LeftOrRight, Relationship, WhosActive } from '../../types'

interface TurnByHandOptions {
  title: string
  /** How many times half way around. An odd number leaves you in each other's places. */
  halves: number
  beats: number
  endFacing: Exclude<EndFacingType, 'NO_CHANGE'>
  whosActive?: WhosActive
}

/** Take hands with another dancer and go around each other, face to face */
export const turnByHand = (
  other: Relationship,
  hand: LeftOrRight,
  { title, halves, beats, endFacing, whosActive }: TurnByHandOptions,
): Promise<void> =>
  perform(
    (dancer) => {
      const endSpot = halves % 2 === 0 ? spotOf(dancer) : relatedSpot(dancer, other)
      const endAt = positionManager.get(getDanceMaster().state.formation, endSpot)
      return [orbit(other, hand, 180 * halves, { beats, endAt, endFacing, faceToFace: true, byHand: true })]
    },
    { title, whosActive },
  )
