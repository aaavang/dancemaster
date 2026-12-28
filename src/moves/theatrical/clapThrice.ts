import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'
import { makeTickerTimeline } from '../core/ticker'
import { clapSound } from './sounds'
import type { DanceMasterInstance } from '../../types'

export const clapThrice = async (danceMaster: DanceMasterInstance, numBeats = 3): Promise<unknown[]> => {
  headerManager.update('Clap Three Times')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  // 4 sub-beats: sound+pulse on 1,2,3; silent on 4
  const subBeatDuration = Math.floor((numBeats * BEATS) / 4)
  const clapTimeline = anime.timeline({
    duration: subBeatDuration,
    autoplay: false,
  })

  for (let i = 0; i < 3; i++) {
    clapTimeline.add({
      begin: () => {
        clapSound.currentTime = 0
        clapSound.play().catch(() => {})
      },
    })
  }
  clapTimeline.add({}) // silent 4th sub-beat

  timelines.push(clapTimeline)

  const pulseDuration = subBeatDuration / 3
  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: pulseDuration,
      autoplay: false,
    })

    for (let i = 0; i < 3; i++) {
      dancerTimeline
        .add({
          targets: dancer.targetId,
          scale: 1.2,
          easing: 'easeOutElastic(1, .6)',
        })
        .add({
          targets: dancer.targetId,
          scale: 1,
          easing: 'easeOutElastic(1, .6)',
        })
        .add({
          targets: dancer.targetId,
          easing: 'easeOutElastic(1, .6)',
        })
    }
    // silent 4th sub-beat: 3 empty frames as spacer
    for (let i = 0; i < 3; i++) dancerTimeline.add({ targets: dancer.targetId })

    timelines.push(dancerTimeline)
  }

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}
