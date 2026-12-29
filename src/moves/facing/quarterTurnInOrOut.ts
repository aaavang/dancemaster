import { Relationships, Turns } from '../../enums'
import { turn } from '../core/actions'
import { WITH_COUPLES } from '../core/formationSets'
import { perform, poseOf } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot } from '../core/spots'
import { headingBetween, oppositeTurn, shortestTurn } from '../core/turn'
import { updateTurnedAround } from '../core/turnedAround'
import type { Dancer, LeftOrRight, Point, Pose } from '../../types'

/** Which shoulder is closest to a point, or neither when it's straight ahead or behind */
const shoulderClosestTo = (pose: Pose, point: Point): LeftOrRight | undefined => {
  const { turn: side, degrees } = shortestTurn(pose.rotation, headingBetween(pose, point))
  return degrees < 1 || degrees > 179 ? undefined : side
}

/**
 * The way a dancer turns in. Everyone in a ring looks straight at the centre, so there it's towards their partner's
 * place, which is what it comes to in a square as well. Without either, it's to the right.
 */
const inwards = (dancer: Dancer): LeftOrRight => {
  const { formation } = getDanceMaster().state
  const pose = poseOf(dancer)
  const partnerShoulder = () =>
    WITH_COUPLES.includes(formation)
      ? shoulderClosestTo(pose, positionManager.get(formation, relatedSpot(dancer, Relationships.PARTNER)))
      : undefined
  return shoulderClosestTo(pose, positionManager.setCenter) ?? partnerShoulder() ?? Turns.RIGHT
}

/** Everyone turns a quarter of the way around over the shoulder closest to the centre of the set, in 2 beats */
export const quarterTurnIn = (): Promise<void> =>
  perform((dancer) => [turn(inwards(dancer), 90, { beats: 2 })], {
    title: 'Quarter Turn In',
    onFinish: updateTurnedAround,
  })

/** Everyone turns a quarter of the way around over the shoulder furthest from the centre of the set, in 2 beats */
export const quarterTurnOut = (): Promise<void> =>
  perform((dancer) => [turn(oppositeTurn(inwards(dancer)), 90, { beats: 2 })], {
    title: 'Quarter Turn Out',
    onFinish: updateTurnedAround,
  })
