import { orbit } from '../core/actions'
import { perform } from '../core/perform'
import { relatedSpot, spotOf } from '../core/spots'
import { placesWith } from '../core/whereabouts'
import type { Dancer, EndFacingType, LeftOrRight, Relationship, WhosActive } from '../../types'

export interface TurnByHandOptions {
  title: string
  /** How many times half way around. An odd number leaves you in each other's places. */
  halves: number
  beats: number
  /** Or the heading each dancer finishes with, to look at whoever they turn next */
  endFacing: Exclude<EndFacingType, 'NO_CHANGE'> | ((dancer: Dancer) => number)
  whosActive?: WhosActive
  /** Set to false to turn steadily to `endFacing`, when there's no time to look at each other first */
  faceToFace?: boolean
}

/** Take hands with another dancer and go around each other, face to face */
export const turnByHand = (
  other: Relationship,
  hand: LeftOrRight,
  { title, halves, beats, endFacing, whosActive, faceToFace = true }: TurnByHandOptions,
): Promise<void> =>
  perform(
    (dancer) => {
      const { own, others } = placesWith(dancer, other)
      const endAt = halves % 2 === 0 ? own : others
      const facing = typeof endFacing === 'function' ? endFacing(dancer) : endFacing
      return [orbit(other, hand, 180 * halves, { beats, endAt, endFacing: facing, faceToFace })]
    },
    { title, whosActive, endsOn: (dancer) => (halves % 2 === 0 ? spotOf(dancer) : relatedSpot(dancer, other)) },
  )
