import anime from 'animejs'
import { BEATS, Directions, Formations, MoveTraits, Role } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { getInnerCirclePosition, positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { makeTurnTimeline } from '../core/turn'
import { turnWhileCircling } from './turnWhileCircling'
import type { DanceMasterInstance, Direction, RoleName } from '../../types'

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

declareTraits(
  [
    leadsInnerQuarterCircleRight,
    leadsInnerQuarterCircleLeft,
    followsInnerQuarterCircleRight,
    followsInnerQuarterCircleLeft,
  ],
  MoveTraits.LEAVES_SPOT,
)
