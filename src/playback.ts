import anime from 'animejs'

/** Controls for whatever is being danced right now. Moves wait for their animations, so they pause and stop too. */

// The types say you can't set it, but it's how anime.js wants you to
const settings = anime as { speed: number }
let paused: anime.AnimeInstance[] = []
let skipping = false

/** Whether what's being danced now isn't shown, so it shouldn't be heard either */
export const isSkipping = (): boolean => skipping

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

// However deep moves are inside each other, they've all heard that an animation is over after waiting this many times
const ENOUGH_WAITS = 100

interface SkipOptions {
  /** Stop here, and carry on as usual. Otherwise it goes on to the end. */
  isThere?: () => boolean
  /** Called with how much time goes by, at normal speed, each time that some does */
  onSkip?: (ms: number) => void
}

/**
 * Start something and get through it without showing it. Everything happens in the same order as it would
 * otherwise, so dancers end up in the same places. Nothing is drawn until it's done, as it never lets the browser.
 */
export async function skipAhead(dance: () => Promise<unknown>, { isThere = () => false, onSkip }: SkipOptions = {}): Promise<void> {
  let isOver = false
  skipping = true
  try {
    const watched = dance().finally(() => { isOver = true })
    watched.catch(() => {})
    for (;;) {
      for (let i = 0; i < ENOUGH_WAITS && !isOver; i++) await Promise.resolve()
      if (isOver) {
        await watched
        return
      }
      if (isThere()) return

      const running = [...new Set(anime.running.filter((animation) => !animation.paused))]
      if (running.length === 0) throw new Error("can't skip something that isn't an animation")
      // Usually it takes a frame to clear out the ones that are over
      anime.running.splice(0, anime.running.length, ...running)
      // To whatever ends next, so what comes after that starts on time
      const ms = Math.min(...running.map(({ duration, currentTime }) => duration - currentTime))
      running.forEach((animation) => animation.seek(animation.currentTime + ms))
      onSkip?.(ms)
    }
  } finally {
    skipping = false
    // They have to find out how far along they are now
    if (!isOver) {
      pauseAnimations()
      resumeAnimations()
    }
  }
}

/** 1 is normal speed, and 0.5 is half of that */
export function setPlaybackSpeed(speed: number): void {
  // Animations work out how far along they are when they start playing, so the ones already going have to start again
  const wasPaused = paused.length > 0
  pauseAnimations()
  settings.speed = speed
  if (!wasPaused) resumeAnimations()
}
