import anime from 'animejs'
import { BEATS, Directions, EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { headingForEndFacing, makeTurnTimeline } from '../core/turn'
import { quarterHouse } from './quarterHouse'
import type { DanceMasterInstance } from '../../types'

export const aroundTheHouseToProgress = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Dance Around')
  headerManager.freeze()

  // Phase 1: 3/4 of a regular around the house
  for (let i = 0; i < 3; i++) {
    await quarterHouse(danceMaster, Directions.RIGHT)
  }

  // Phase 2: Each dancer moves to their partner's position, facing away from center
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  const numBeats = 4

  for (const dancer of Object.values(state.dancers)) {
    const targetPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.role,
      Relationships.OPPOSITE,
    )
    const targetPos = positionManager.get(state.formation, targetPositionName)
    const homePos = positionManager.get(state.formation, dancer.role)

    const moveTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: numBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    moveTimeline.add({
      translateX: targetPos.x - homePos.x,
      translateY: targetPos.y - homePos.y,
      complete: () => {
        dancer.currentNamedPosition = targetPositionName
      },
    })
    timelines.push(moveTimeline)

    timelines.push(
      makeTurnTimeline(dancer, {
        to: headingForEndFacing(danceMaster, EndFacing.AWAY_FROM_CENTER, targetPositionName)!,
        turn: Turns.RIGHT,
        maxDegrees: 270,
        beats: numBeats,
      }),
    )
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  headerManager.unfreeze()
}

declareTraits([aroundTheHouseToProgress], MoveTraits.SPINS)
