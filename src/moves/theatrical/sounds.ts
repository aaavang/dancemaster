import { isSkipping } from '../../playback'

export const clapSound = new Audio(import.meta.env.BASE_URL + 'clap.mp3')
clapSound.preload = 'auto'
export const stompSound = new Audio(import.meta.env.BASE_URL + 'stomp.mp3')
stompSound.preload = 'auto'
export const bellSound = new Audio(import.meta.env.BASE_URL + 'bell.mp3')
bellSound.preload = 'auto'

/** From the beginning, even if it's still playing from the last time */
export function playSound(sound: HTMLAudioElement): void {
  if (isSkipping()) return
  sound.currentTime = 0
  sound.play().catch(() => {})
}
