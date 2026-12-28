import anime from 'animejs'
import { BEATS } from '../../enums'
import { getDanceMaster } from '../core/registry'
import { makeTickerTimeline } from '../core/ticker'
import { addPulse } from './pulse'
import { clapSound } from './sounds'

export const singleClap = async (numBeats: number): Promise<void> => {
  const state = getDanceMaster().state
  const timelines: anime.AnimeTimelineInstance[] = []
  const clapTimeline = anime.timeline({
    duration: numBeats * BEATS,
    autoplay: false,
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
    addPulse(dancerTimeline, dancer.targetId)
    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}
