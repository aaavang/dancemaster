import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'
import { getDanceMaster } from '../core/registry'
import { makeTickerTimeline } from '../core/ticker'
import { addPulse } from './pulse'
import { stompSound } from './sounds'

const HITS = 4

/** Bend down and beat your hands on your knees four times */
export const beatKnees = async (numBeats = 2): Promise<void> => {
  headerManager.update('Beat Knees')
  const hitDuration = (numBeats * BEATS) / HITS

  const sounds = anime.timeline({ duration: hitDuration, autoplay: false })
  for (let i = 0; i < HITS; i++) {
    sounds.add({
      begin: () => {
        stompSound.currentTime = 0
        stompSound.play().catch(() => {})
      },
    })
  }

  // A pulse has four parts
  const pulses = Object.values(getDanceMaster().state.dancers).map((dancer) => {
    const pulse = anime.timeline({ duration: hitDuration / 4, autoplay: false })
    for (let i = 0; i < HITS; i++) addPulse(pulse, dancer.targetId)
    return pulse
  })

  const timelines = [sounds, ...pulses, makeTickerTimeline(numBeats)]
  timelines.forEach((timeline) => timeline.play())
  await Promise.all(timelines.map((timeline) => timeline.finished))
}
