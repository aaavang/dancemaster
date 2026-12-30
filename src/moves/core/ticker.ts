import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'

// While set, beats are added up here instead of being counted in the header
let measured: { beats: number } | null = null

let beatsCounted = 0

/** How many beats have been danced so far, to measure how long something takes */
export const getBeatsCounted = (): number => beatsCounted

/** The next move starts on the beat, wherever the last one was called off */
export function startOnTheBeat(): void {
  beatsCounted = Math.ceil(beatsCounted)
}

// Adding up parts of beats leaves tiny differences
const TINY = 1e-6

/**
 * Start something without letting it count beats in the header, and find out how many it would have counted.
 * Only sees what starts right away, so a move danced as several performs reports just its first part.
 */
export function measureBeats<T>(start: () => T): { result: T; beats: number } {
  const outer = measured
  const own = { beats: 0 }
  measured = own
  try {
    return { result: start(), beats: own.beats }
  } finally {
    measured = outer
  }
}

export function makeTickerTimeline(numOfBeats: number): anime.AnimeTimelineInstance {
  const isMeasuring = measured !== null
  // The move before may have ended in the middle of a beat
  const start = isMeasuring ? 0 : beatsCounted
  const end = start + numOfBeats
  if (measured) measured.beats = Math.max(measured.beats, numOfBeats)
  else beatsCounted += numOfBeats

  const tickerTimeline = anime.timeline({
    easing: 'linear',
    autoplay: false,
  })

  for (let beat = start; beat < end - TINY;) {
    const nextBeat = Math.floor(beat + TINY) + 1
    const isWhole = nextBeat <= end + TINY
    const until = isWhole ? nextBeat : end
    tickerTimeline.add({
      duration: (until - beat) * BEATS,
      complete: isWhole && !isMeasuring ? () => headerManager.tick() : undefined,
    })
    beat = until
  }
  return tickerTimeline
}
