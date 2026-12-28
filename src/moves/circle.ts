import anime from 'animejs'
import {
  BEATS,
  Directions,
  Formations,
  Role,
  getInnerCirclePosition,
  headerManager,
  isActive,
  makeTickerTimeline,
  positionManager,
} from './utils'
import { makeTurnTimeline, shortestTurn } from './turn'
import type { TurnBy } from './turn'
import type { Dancer, DanceMasterInstance, Direction, Position, RoleName } from '../types'

/**
 * Circling turns a dancer by as much as they travel around the set. Dancers facing out keep facing out;
 * everyone else finishes facing the center.
 */
const turnWhileCircling = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  nextPositionName: Position,
  beats: number,
): TurnBy => {
  const { formation } = danceMaster.state
  const centerHeading = positionManager.get(formation, dancer.currentNamedPosition).rotation
  const nextCenterHeading = positionManager.get(formation, nextPositionName).rotation

  const travel = shortestTurn(centerHeading, nextCenterHeading)
  const straighten = shortestTurn(dancer.arrowAngle, centerHeading)
  const isFacingOut = straighten.degrees > 91
  const correction = isFacingOut ? shortestTurn(dancer.arrowAngle, centerHeading + 180) : straighten

  if (correction.turn === travel.turn) {
    return { turn: travel.turn, degrees: travel.degrees + correction.degrees, beats }
  }
  return travel.degrees >= correction.degrees
    ? { turn: travel.turn, degrees: travel.degrees - correction.degrees, beats }
    : { turn: correction.turn, degrees: correction.degrees - travel.degrees, beats }
}

const quarterCircle = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
): Promise<unknown[]> => {
  headerManager.update('Quarter Circle ' + direction)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  switch (state.formation) {
    case Formations.EIGHT_HAND_SQUARE:
      for (const dancer of Object.values(state.dancers)) {
        const timeline = anime.timeline({
          targets: dancer.targetId,
          duration: 2 * BEATS,
          easing: 'linear',
          autoplay: false,
        })

        const nextPositionName = danceMaster.getNextPositionNameOfSameRole(direction, dancer.currentNamedPosition)
        const intermediateNextPositionName = danceMaster.getNextPosition(direction, dancer.currentNamedPosition)
        const homePosition = positionManager.get(state.formation, dancer.role)
        const intermediateNextPosition = positionManager.get(state.formation, intermediateNextPositionName)
        const nextPosition = positionManager.get(state.formation, nextPositionName)

        const intermediateTranslateX = intermediateNextPosition.x - homePosition.x
        const intermediateTranslateY = intermediateNextPosition.y - homePosition.y
        const translateX = nextPosition.x - homePosition.x
        const translateY = nextPosition.y - homePosition.y

        timeline
          .add({
            translateX: intermediateTranslateX,
            translateY: intermediateTranslateY,
            complete: () => {
              dancer.currentNamedPosition = intermediateNextPositionName
            },
          })
          .add({
            translateX,
            translateY,
            complete: () => {
              dancer.currentNamedPosition = nextPositionName
            },
          })

        timelines.push(timeline)

        timelines.push(
          makeTurnTimeline(dancer, turnWhileCircling(danceMaster, dancer, nextPositionName, 4)),
        )
      }
      break
    default:
      throw new Error('invalid formation')
  }
  const tickerTimeline = makeTickerTimeline(4)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

const circleHalfway = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
): Promise<void> => {
  headerManager.update(`Circle ${direction}`)
  await quarterCircle(danceMaster, direction)
  await quarterCircle(danceMaster, direction)
}

export const innerQuarterCircle = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
  whosActive: RoleName,
  endInRegularPosition: boolean,
  numBeats = 4,
): Promise<unknown[]> => {
  headerManager.update(`Inner Quarter Circle ${direction} - ${whosActive === Role.LEAD ? 'Leads' : 'Follows'}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  switch (state.formation) {
    case Formations.EIGHT_HAND_SQUARE:
      for (const dancer of Object.values(state.dancers)) {
        if (!isActive(dancer, whosActive)) continue

        const timeline = anime.timeline({
          targets: dancer.targetId,
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })

        let modifiedDirection = direction
        if (dancer.turnedAround) {
          modifiedDirection = direction === Directions.RIGHT ? Directions.LEFT : Directions.RIGHT
        }

        const nextPositionName = danceMaster.getNextPositionNameOfSameRole(modifiedDirection, dancer.currentNamedPosition)
        const homePosition = positionManager.get(state.formation, dancer.role)
        const nextPosition = endInRegularPosition
          ? positionManager.get(state.formation, nextPositionName)
          : getInnerCirclePosition(state.formation, nextPositionName)

        const translateX = nextPosition.x - homePosition.x
        const translateY = nextPosition.y - homePosition.y

        timeline.add({
          translateX,
          translateY,
          complete: () => {
            dancer.currentNamedPosition = nextPositionName
            if (endInRegularPosition) {
              dancer.turnedAround = false
            }
          },
        })

        timelines.push(timeline)

        timelines.push(
          makeTurnTimeline(dancer, turnWhileCircling(danceMaster, dancer, nextPositionName, numBeats)),
        )
      }
      break
    default:
      throw new Error('invalid formation')
  }
  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const quarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterCircle(danceMaster, Directions.LEFT)
export const quarterCircleRight = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterCircle(danceMaster, Directions.RIGHT)
export const circleLeftHalfway = (danceMaster: DanceMasterInstance): Promise<void> =>
  circleHalfway(danceMaster, Directions.LEFT)
export const circleRightHalfway = (danceMaster: DanceMasterInstance): Promise<void> =>
  circleHalfway(danceMaster, Directions.RIGHT)
export const followsFastInnerCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  [1, 2, 3, 4].reduce<Promise<unknown[]>>(
    (promise, val) =>
      promise.then(() => innerQuarterCircle(danceMaster, Directions.LEFT, Role.FOLLOW, val === 4, 2)),
    Promise.resolve([]),
  )
export const leadsFastInnerCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  [1, 2, 3, 4].reduce<Promise<unknown[]>>(
    (promise, val) =>
      promise.then(() => innerQuarterCircle(danceMaster, Directions.LEFT, Role.LEAD, val === 4, 2)),
    Promise.resolve([]),
  )
export const leadsInnerQuarterCircleRight = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.LEAD, false)
export const leadsInnerQuarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.LEAD, false)
export const followsInnerQuarterCircleRight = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.FOLLOW, false)
export const followsInnerQuarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.FOLLOW, false)
export const leadsInnerQuarterCircleRightEndHome = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.LEAD, true)
export const leadsInnerQuarterCircleLeftEndHome = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.LEAD, true)
export const followsInnerQuarterCircleRightEndHome = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.RIGHT, Role.FOLLOW, true)
export const followsInnerQuarterCircleLeftEndHome = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  innerQuarterCircle(danceMaster, Directions.LEFT, Role.FOLLOW, true)
