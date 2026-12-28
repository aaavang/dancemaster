import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'
import { getDanceMaster } from '../core/registry'
import { makeTickerTimeline } from '../core/ticker'
import { clapSound } from './sounds'

export const clapTwice = async (): Promise<unknown[]> => {
  headerManager.update('Clap Twice')
  const state = getDanceMaster().state
  const timelines: (anime.AnimeTimelineInstance)[] = []

  const tickerTimeline = makeTickerTimeline(2)
  timelines.push(tickerTimeline)

  const clapTimeline = anime.timeline({
    duration: 1 * BEATS,
    autoplay: false,
  })

  clapTimeline.add({
    begin: () => {
      clapSound.currentTime = 0
        clapSound.play().catch(() => {})
    },
  })

  clapTimeline.add({
    begin: () => {
      clapSound.currentTime = 0
        clapSound.play().catch(() => {})
    },
  })

  timelines.push(clapTimeline)

  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: 0.25 * BEATS,
      autoplay: false,
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1.2,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1.2,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    timelines.push(dancerTimeline)
  }

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}
