import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'

// While set, beats are added up here instead of being counted in the header
let measured: { beats: number } | null = null

let beatsCounted = 0

/** How many beats have been danced so far, to measure how long something takes */
export const getBeatsCounted = (): number => beatsCounted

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
  if (measured) measured.beats = Math.max(measured.beats, numOfBeats)
  else beatsCounted += numOfBeats

  const tickerTimeline = anime.timeline({
    duration: BEATS,
    easing: 'linear',
    autoplay: false,
  })

  for (let i = 0; i < numOfBeats; i++) {
    if (isMeasuring) {
      tickerTimeline.add({})
    } else {
      tickerTimeline.add({
        complete: () => {
          headerManager.tick()
        },
      })
    }
  }
  return tickerTimeline
}
