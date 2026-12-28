import anime from 'animejs'

/** Controls for whatever is being danced right now. Moves wait for their animations, so they pause and stop too. */

// The types say you can't set it, but it's how anime.js wants you to
const settings = anime as { speed: number }
let paused: anime.AnimeInstance[] = []

export function pauseAnimations(): void {
  const playing = anime.running.filter((animation) => !animation.paused)
  playing.forEach((animation) => animation.pause())
  paused.push(...playing)
}

export function resumeAnimations(): void {
  const resuming = paused
  paused = []
  resuming.forEach((animation) => animation.play())
}

/** Stop everything where it is, for good. Moves that were waiting for it never carry on. */
export function stopAnimations(): void {
  pauseAnimations()
  paused = []
}

/** 1 is normal speed, and 0.5 is half of that */
export function setPlaybackSpeed(speed: number): void {
  // Animations work out how far along they are when they start playing, so the ones already going have to start again
  const wasPaused = paused.length > 0
  pauseAnimations()
  settings.speed = speed
  if (!wasPaused) resumeAnimations()
}
