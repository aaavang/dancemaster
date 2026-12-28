import anime from 'animejs'
import { BEATS, Directions, EndFacing, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from '../core/turn'
import { MAX_HAND_TURN_DEGREES } from './shared'
import type { DanceMasterInstance, EndFacingType, LeftOrRight } from '../../types'

const turnCornerHalfway = async (
  danceMaster: DanceMasterInstance,
  direction: LeftOrRight,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
  snapToPosition = true,
): Promise<unknown[]> => {
  headerManager.update(`Turn Corner Halfway ${direction}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    const cornerPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.currentNamedPosition,
      Relationships.CORNER,
    )
    const currentPosition = positionManager.get(state.formation, dancer.currentNamedPosition)
    const cornerPosition = positionManager.get(state.formation, cornerPositionName)

    const currentOffsets =
      snapToPosition && dancer.currentNamedPosition === dancer.role
        ? { x: 0, y: 0 }
        : dancer.getTranslation()

    const halfwayPoint = {
      x: (currentPosition.x + cornerPosition.x) / 2,
      y: (currentPosition.y + cornerPosition.y) / 2,
    }

    const desiredDistance =
      Math.sqrt(
        Math.pow(halfwayPoint.x - currentPosition.x, 2) +
          Math.pow(halfwayPoint.y - currentPosition.y, 2),
      ) / 2
    const modifier =
      desiredDistance /
      Math.sqrt(
        Math.pow(currentPosition.y - cornerPosition.y, 2) +
          Math.pow(cornerPosition.x - currentPosition.x, 2),
      )

    const pointModifier = {
      x: modifier * (currentPosition.y - cornerPosition.y),
      y: modifier * (cornerPosition.x - currentPosition.x),
    }

    const intermediatePoint = {
      x:
        direction === Directions.RIGHT
          ? halfwayPoint.x - pointModifier.x
          : halfwayPoint.x + pointModifier.x,
      y:
        direction === Directions.RIGHT
          ? halfwayPoint.y - pointModifier.y
          : halfwayPoint.y + pointModifier.y,
    }

    const timeline = anime.timeline({
      targets: dancer.targetId,
      duration: 1 * BEATS,
      easing: 'linear',
      autoplay: false,
      complete: () => {
        dancer.currentNamedPosition = cornerPositionName
      },
    })

    const intermediateTranslateX = currentOffsets.x + (intermediatePoint.x - currentPosition.x)
    const intermediateTranslateY = currentOffsets.y + (intermediatePoint.y - currentPosition.y)

    const endTranslateX = currentOffsets.x + (cornerPosition.x - currentPosition.x)
    const endTranslateY = currentOffsets.y + (cornerPosition.y - currentPosition.y)

    timeline
      .add({
        translateX: intermediateTranslateX,
        translateY: intermediateTranslateY,
      })
      .add({
        translateX: endTranslateX,
        translateY: endTranslateY,
      })

    timelines.push(timeline)

    // By default, end up facing the person you swapped with (they're now at your old position)
    timelines.push(
      makeTurnTimeline(dancer, {
        to:
          headingForEndFacing(danceMaster, endFacing, cornerPositionName) ??
          headingBetween(cornerPosition, currentPosition),
        turn: direction,
        maxDegrees: MAX_HAND_TURN_DEGREES,
        beats: 2,
      }),
    )
  }
  const tickerTimeline = makeTickerTimeline(2)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const turnCornerHalfwayByTheRight = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnCornerHalfway(danceMaster, Turns.RIGHT, endFacing)
export const turnCornerHalfwayByTheLeft = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnCornerHalfway(danceMaster, Turns.LEFT, endFacing)
