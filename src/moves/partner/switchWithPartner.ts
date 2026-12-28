import anime from 'animejs'
import { BEATS, FormationGroups, Formations } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import type { DanceMasterInstance } from '../../types'

export const switchWithPartner = async (
  danceMaster: DanceMasterInstance,
  numBeats = 4,
): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update('Switch With Partner')
  const timelines: anime.AnimeTimelineInstance[] = []
  switch (state.formation) {
    case Formations.TWO_FACING_TWO:
    case Formations.EIGHT_HAND_SQUARE: {
      const groups: Record<string, typeof state.dancers[string][]> = {}
      for (const dancer of Object.values(state.dancers)) {
        const group = FormationGroups[state.formation][dancer.currentNamedPosition]
        if (!groups[group]) {
          groups[group] = []
        }
        groups[group].push(dancer)
      }

      Object.values(groups).forEach((group) => {
        const [dancer1, dancer2] = group
        const dancer1Timeline = anime.timeline({
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        const dancer2Timeline = anime.timeline({
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })

        const dancer1DesiredPosition = positionManager.get(state.formation, dancer2.currentNamedPosition)
        const dancer2DesiredPosition = positionManager.get(state.formation, dancer1.currentNamedPosition)
        const dancer1StartingPosition = positionManager.get(state.formation, dancer1.role)
        const dancer2StartingPosition = positionManager.get(state.formation, dancer2.role)

        dancer1Timeline.add({
          targets: dancer1.targetId,
          translateX: dancer1DesiredPosition.x - dancer1StartingPosition.x,
          translateY: dancer1DesiredPosition.y - dancer1StartingPosition.y,
          complete: () => {
            const tempNamedPosition = dancer1.currentNamedPosition
            const tempPosition = { ...dancer1.position }
            dancer1.currentNamedPosition = dancer2.currentNamedPosition
            dancer1.position = dancer2.position
            dancer2.currentNamedPosition = tempNamedPosition
            dancer2.position = tempPosition
          },
        })

        dancer2Timeline.add({
          targets: dancer2.targetId,
          translateX: dancer2DesiredPosition.x - dancer2StartingPosition.x,
          translateY: dancer2DesiredPosition.y - dancer2StartingPosition.y,
        })

        timelines.push(dancer1Timeline)
        timelines.push(dancer2Timeline)
      })
      break
    }
    default:
      throw new Error('invalid formation')
  }
  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const fastSwitchWithPartner = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  switchWithPartner(danceMaster, 2)
