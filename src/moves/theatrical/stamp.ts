import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'
import { makeTickerTimeline } from '../core/ticker'
import { addPulse } from './pulse'
import { stompSound } from './sounds'
import type { DanceMasterInstance } from '../../types'

export const stampAnimation = async (
  danceMaster: DanceMasterInstance,
  numBeats: number,
): Promise<unknown[]> => {
  headerManager.update('Stamp')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  // 4 sub-beats: sound+pulse on 1,2,3; silent on 4
  const subBeatDuration = Math.floor((numBeats * BEATS) / 4)

  const stompTimeline = anime.timeline({
    duration: subBeatDuration,
    autoplay: false,
  })
  for (let i = 0; i < 3; i++) {
    stompTimeline.add({
      begin: () => {
        stompSound.currentTime = 0
        stompSound.play().catch(() => {})
      },
    })
  }
  stompTimeline.add({}) // silent 4th sub-beat
  timelines.push(stompTimeline)

  const pulseDuration = subBeatDuration / 4
  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: pulseDuration,
      autoplay: false,
    })

    for (let i = 0; i < 3; i++) {
      addPulse(dancerTimeline, dancer.targetId)
    }
    // silent 4th sub-beat: 4 empty frames as spacer
    for (let i = 0; i < 4; i++) dancerTimeline.add({ targets: dancer.targetId })

    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}
