import anime from 'animejs'
import { BEATS, Directions, Formations } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { makeTurnTimeline } from '../core/turn'
import { turnWhileCircling } from './turnWhileCircling'
import type { DanceMasterInstance, Direction } from '../../types'

export const quarterCircle = async (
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

export const quarterCircleLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterCircle(danceMaster, Directions.LEFT)
export const quarterCircleRight = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterCircle(danceMaster, Directions.RIGHT)
