import anime from 'animejs'
import { BEATS } from '../../enums'
import { addPulse } from './pulse'
import { clapSound } from './sounds'
import type { Dancer } from '../../types'

/** Some dancers clap once a beat. Play it alongside a move in which they stay where they are, and don't turn. */
export const clapInTime = (dancers: Dancer[], beats: number): anime.AnimeTimelineInstance[] => {
  const sounds = anime.timeline({ duration: BEATS, autoplay: false })
  for (let i = 0; i < beats; i++) {
    sounds.add({
      begin: () => {
        clapSound.currentTime = 0
        clapSound.play().catch(() => {})
      },
    })
  }
  const pulses = dancers.map((dancer) => {
    // A pulse has four parts
    const pulse = anime.timeline({ duration: BEATS / 4, autoplay: false })
    for (let i = 0; i < beats; i++) addPulse(pulse, dancer.arrowId, 1.15)
    return pulse
  })
  return [sounds, ...pulses]
}
