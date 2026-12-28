import anime from 'animejs'
import { BEATS, MoveTraits, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { makeTurnTimeline } from '../core/turn'
import { computeCoupleCircleParams, leadAroundCircularStep } from './coupleCircle'
import type { DanceMasterInstance } from '../../types'

export const leadAround = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Lead Around')
  headerManager.freeze()

  const { couples, formationCenter } = computeCoupleCircleParams(danceMaster)
  const beatsPerStep = 2
  const circleSteps = 6
  const anglePerCircleStep = (2 * Math.PI) / circleSteps
  const turnBeats = 4

  // Phase 1: Walk CCW full circle (6 counts)
  for (let step = 1; step <= circleSteps; step++) {
    await leadAroundCircularStep(
      danceMaster, couples, formationCenter, -step * anglePerCircleStep, -1, beatsPerStep, false,
    )
  }

  // Turn around 180° on the spot (2 counts)
  const turnTimelines: anime.AnimeTimelineInstance[] = []
  for (const couple of couples) {
    for (const dancer of [couple.lead, couple.follow]) {
      turnTimelines.push(makeTurnTimeline(dancer, { turn: Turns.RIGHT, degrees: 180, beats: turnBeats }))
    }
  }
  const turnTickerTimeline = makeTickerTimeline(turnBeats)
  turnTimelines.push(turnTickerTimeline)
  turnTimelines.forEach((t) => t.play())
  await Promise.all(turnTimelines.map((t) => t.finished))

  // Phase 2: Walk CW full circle (6 steps, no snap)
  for (let step = 1; step <= circleSteps; step++) {
    await leadAroundCircularStep(
      danceMaster, couples, formationCenter, step * anglePerCircleStep, 1, beatsPerStep, false,
    )
  }

  // Final step: move to home position and face center
  const homeBeats = 4
  const homeTimelines: anime.AnimeTimelineInstance[] = []
  const state = danceMaster.state
  for (const couple of couples) {
    for (const dancer of [couple.lead, couple.follow]) {
      const homePos = positionManager.get(state.formation, dancer.role)

      const moveTimeline = anime.timeline({
        targets: dancer.targetId,
        duration: homeBeats * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      moveTimeline.add({
        translateX: 0,
        translateY: 0,
        complete: () => {
          dancer.currentNamedPosition = dancer.role
        },
      })
      homeTimelines.push(moveTimeline)

      homeTimelines.push(makeTurnTimeline(dancer, { to: homePos.rotation, turn: Turns.SHORTEST, beats: homeBeats }))
    }
  }
  const homeTickerTimeline = makeTickerTimeline(homeBeats)
  homeTimelines.push(homeTickerTimeline)
  homeTimelines.forEach((t) => t.play())
  await Promise.all(homeTimelines.map((t) => t.finished))

  headerManager.unfreeze()
}

declareTraits([leadAround], MoveTraits.SPINS)
