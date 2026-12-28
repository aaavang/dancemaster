import anime from 'animejs'
import { BEATS } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { bellSound } from './sounds'
import type { DanceMasterInstance } from '../../types'

export const ringTheBell = async (
  danceMaster: DanceMasterInstance,
  numBeats: number,
): Promise<unknown[]> => {
  headerManager.update('Ring the Bell')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  const bellTimeline = anime.timeline({ duration: numBeats * BEATS, autoplay: false })
  bellTimeline.add({
    begin: () => {
      bellSound.currentTime = 0
      bellSound.play().catch(() => {})
    },
  })
  timelines.push(bellTimeline)

  const vibrateAmount = 3 * positionManager.scaleFactor
  for (const dancer of Object.values(state.dancers)) {
    const start = dancer.getTranslation()
    const totalSegments = numBeats * 4
    const segmentDuration = Math.floor((numBeats * BEATS) / totalSegments)
    const dancerTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: segmentDuration,
      easing: 'easeInOutSine',
      autoplay: false,
    })
    for (let i = 0; i < totalSegments - 1; i++) {
      const offsetX = (i % 2 === 0 ? 1 : -1) * vibrateAmount
      dancerTimeline.add({
        translateX: start.x + offsetX,
        translateY: start.y,
      })
    }
    dancerTimeline.add({ translateX: start.x, translateY: start.y })
    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((t) => t.play())
  return Promise.all(timelines.map((t) => t.finished))
}
