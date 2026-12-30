import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'

// While set, beats are added up here instead of being counted in the header
let measured: { beats: number } | null = null

let beatsCounted = 0

/** How many beats have been danced so far, to measure how long something takes */
export const getBeatsCounted = (): number => beatsCounted

/** Whatever is being counted now. That's several when moves are danced at the same time. */
const counting = new Set<anime.AnimeTimelineInstance>()

/** The next move starts on the beat, wherever the last one was called off */
export function startOnTheBeat(): void {
  beatsCounted = Math.ceil(beatsCounted)
  counting.clear()
}

// Adding up parts of beats leaves tiny differences
const TINY = 1e-6
// Every move starts a frame after the one before it, so moves at the same time get a little out of step
const NEARLY_ON_THE_BEAT = 0.2

/** Where in the music something that starts now is. Others may have counted further ahead already. */
function findStart(): number {
  const beatsAhead = Math.max(0, ...[...counting].map(({ duration, currentTime }) => (duration - currentTime) / BEATS))
  if (beatsAhead < TINY) return beatsCounted
  const start = beatsCounted - beatsAhead
  const beat = Math.round(start)
  return Math.abs(start - beat) < NEARLY_ON_THE_BEAT ? beat : start
}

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
  const start = isMeasuring ? 0 : findStart()
  const countedBefore = beatsCounted
  const end = start + numOfBeats
  if (measured) measured.beats = Math.max(measured.beats, numOfBeats)
  else beatsCounted = Math.max(beatsCounted, end)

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
      complete: isWhole && !isMeasuring && nextBeat > countedBefore + TINY ? () => headerManager.tick() : undefined,
    })
    beat = until
  }
  if (!isMeasuring) {
    counting.add(tickerTimeline)
    void tickerTimeline.finished.then(() => counting.delete(tickerTimeline))
  }
  return tickerTimeline
}
