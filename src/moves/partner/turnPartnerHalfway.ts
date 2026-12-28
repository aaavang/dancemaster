import anime from 'animejs'
import { BEATS, Directions, EndFacing, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from '../core/turn'
import { MAX_HAND_TURN_DEGREES } from './shared'
import type { DanceMasterInstance, EndFacingType, LeftOrRight } from '../../types'

export const turnPartnerHalfway = async (
  danceMaster: DanceMasterInstance,
  direction: LeftOrRight,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
  snapToPosition = true,
): Promise<unknown[]> => {
  headerManager.update(`Turn Partner Halfway ${direction}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    const partnerPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.currentNamedPosition,
      Relationships.PARTNER,
    )
    const currentPosition = positionManager.get(state.formation, dancer.currentNamedPosition)
    const partnerPosition = positionManager.get(state.formation, partnerPositionName)

    const currentOffsets =
      snapToPosition && dancer.currentNamedPosition === dancer.role
        ? { x: 0, y: 0 }
        : dancer.getTranslation()

    const halfwayPoint = {
      x: (currentPosition.x + partnerPosition.x) / 2,
      y: (currentPosition.y + partnerPosition.y) / 2,
    }

    const desiredDistance =
      Math.sqrt(
        Math.pow(halfwayPoint.x - currentPosition.x, 2) +
          Math.pow(halfwayPoint.y - currentPosition.y, 2),
      ) / 2
    const modifier =
      desiredDistance /
      Math.sqrt(
        Math.pow(currentPosition.y - partnerPosition.y, 2) +
          Math.pow(partnerPosition.x - currentPosition.x, 2),
      )

    const pointModifier = {
      x: modifier * (currentPosition.y - partnerPosition.y),
      y: modifier * (partnerPosition.x - currentPosition.x),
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
        dancer.currentNamedPosition = partnerPositionName
      },
    })

    const intermediateTranslateX = currentOffsets.x + (intermediatePoint.x - currentPosition.x)
    const intermediateTranslateY = currentOffsets.y + (intermediatePoint.y - currentPosition.y)

    const endTranslateX = currentOffsets.x + (partnerPosition.x - currentPosition.x)
    const endTranslateY = currentOffsets.y + (partnerPosition.y - currentPosition.y)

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
          headingForEndFacing(danceMaster, endFacing, partnerPositionName) ??
          headingBetween(partnerPosition, currentPosition),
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

export const turnPartnerHalfwayByTheRight = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Turns.RIGHT, endFacing)
export const turnPartnerHalfwayByTheRightEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Turns.RIGHT, EndFacing.CENTER)
export const turnPartnerHalfwayByTheLeft = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Turns.LEFT, endFacing)
export const turnPartnerHalfwayByTheLeftEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Turns.LEFT, EndFacing.CENTER)
