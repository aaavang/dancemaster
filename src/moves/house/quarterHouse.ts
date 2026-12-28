import anime from 'animejs'
import { BEATS, DancerLayouts, Directions, EndFacing, FormationGroups, MoveTraits, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from '../core/turn'
import type { DanceMasterInstance, EndFacingType, LeftOrRight, Position } from '../../types'

export const quarterHouse = async (
  danceMaster: DanceMasterInstance,
  direction: LeftOrRight,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
): Promise<unknown[]> => {
  headerManager.update(`Quarter House ${direction}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  const groups: Record<string, typeof state.dancers[string][]> = {}
  for (const dancer of Object.values(state.dancers)) {
    const group = FormationGroups[state.formation][dancer.currentNamedPosition]
    if (!groups[group]) {
      groups[group] = []
    }
    groups[group].push(dancer)
  }

  for (const group of Object.values(groups)) {
    const lead = group.find(
      (dancer) =>
        DancerLayouts[state.formation].indexOf(dancer.currentNamedPosition) % 2 === 0,
    )!
    const follow = group.find(
      (dancer) =>
        DancerLayouts[state.formation].indexOf(dancer.currentNamedPosition) % 2 === 1,
    )!

    const timeline = anime.timeline({
      duration: 2 * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    let leadsMoving = direction === Directions.RIGHT
    for (let i = 0; i < 2; ++i) {
      const movingDancer = leadsMoving ? lead : follow
      const partner = leadsMoving ? follow : lead

      const currentPosition = positionManager.get(state.formation, movingDancer.currentNamedPosition)
      const nextPositionName = danceMaster.getNextPositionNameOfSameRole(direction, movingDancer.currentNamedPosition)
      const partnerNextPositionName = danceMaster.getNextPositionNameOfSameRole(direction, partner.currentNamedPosition)
      const nextPosition = positionManager.get(state.formation, nextPositionName)
      const movingCurrentOffsets = movingDancer.getTranslation()

      const translateX = movingCurrentOffsets.x + (nextPosition.x - currentPosition.x)
      const translateY = movingCurrentOffsets.y + (nextPosition.y - currentPosition.y)

      timeline.add({
        targets: movingDancer.targetId,
        translateX,
        translateY,
        complete: () => {
          movingDancer.currentNamedPosition = nextPositionName
        },
      })

      let intermediateStartPosition: Position
      let intermediateTargetPosition: Position
      if (direction === Directions.RIGHT) {
        if (leadsMoving) {
          intermediateStartPosition = nextPositionName
          intermediateTargetPosition = partner.currentNamedPosition
        } else {
          intermediateStartPosition = movingDancer.currentNamedPosition
          intermediateTargetPosition = partnerNextPositionName
        }
      } else {
        if (leadsMoving) {
          intermediateStartPosition = movingDancer.currentNamedPosition
          intermediateTargetPosition = partnerNextPositionName
        } else {
          intermediateStartPosition = nextPositionName
          intermediateTargetPosition = partner.currentNamedPosition
        }
      }

      // Keep looking at your partner while the couple turns
      const endHeading = headingForEndFacing(danceMaster, endFacing, nextPositionName)
      const partnerNextPosition = positionManager.get(state.formation, partnerNextPositionName)
      timelines.push(
        makeTurnTimeline(movingDancer, [
          {
            to: headingBetween(
              positionManager.get(state.formation, intermediateStartPosition),
              positionManager.get(state.formation, intermediateTargetPosition),
            ),
            turn: direction,
            beats: 2,
          },
          endHeading === null
            ? { to: headingBetween(nextPosition, partnerNextPosition), turn: direction, beats: 2 }
            : { to: endHeading, turn: Turns.SHORTEST, beats: 2 },
        ]),
      )

      leadsMoving = !leadsMoving
    }
    timelines.push(timeline)
  }

  const tickerTimeline = makeTickerTimeline(4)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const quarterHouseRight = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterHouse(danceMaster, Directions.RIGHT)
export const quarterHouseLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterHouse(danceMaster, Directions.LEFT)

declareTraits([quarterHouseRight, quarterHouseLeft], MoveTraits.SPINS)
