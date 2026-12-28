import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'

let tickerSuppressed = false

export function suppressTicker(suppressed: boolean): void {
  tickerSuppressed = suppressed
}

export function makeTickerTimeline(numOfBeats: number): anime.AnimeTimelineInstance {
  const tickerTimeline = anime.timeline({
    duration: BEATS,
    easing: 'linear',
    autoplay: false,
  })

  for (let i = 0; i < numOfBeats; i++) {
    if (tickerSuppressed) {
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
