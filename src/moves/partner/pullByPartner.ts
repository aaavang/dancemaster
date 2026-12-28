import anime from 'animejs'
import { BEATS, Directions, FormationGroups, Formations } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import type { DanceMasterInstance, Direction } from '../../types'

export const pullByPartner = async (
  danceMaster: DanceMasterInstance,
  direction: Direction = Directions.RIGHT,
  numBeats = 4,
): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update(`Pull By ${direction === Directions.RIGHT ? 'Right' : 'Left'}`)
  const timelines: anime.AnimeTimelineInstance[] = []
  // passing on right: each dancer arcs to their own right
  // passing on left: each dancer arcs to their own left
  const arcSign = direction === Directions.RIGHT ? 1 : -1
  const arcAmount = 15 * positionManager.scaleFactor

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
        const pos1 = positionManager.get(state.formation, dancer1.currentNamedPosition)
        const pos2 = positionManager.get(state.formation, dancer2.currentNamedPosition)
        const home1 = positionManager.get(state.formation, dancer1.role)
        const home2 = positionManager.get(state.formation, dancer2.role)

        const midX = (pos1.x + pos2.x) / 2
        const midY = (pos1.y + pos2.y) / 2

        // Perpendicular to the line between partners
        const dx = pos2.x - pos1.x
        const dy = pos2.y - pos1.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        // Right-hand perpendicular of dancer1's travel direction (toward dancer2)
        const perpX = -dy / dist
        const perpY = dx / dist

        const dancer1Timeline = anime.timeline({
          targets: dancer1.targetId,
          duration: (numBeats / 2) * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        dancer1Timeline
          .add({
            translateX: midX + perpX * arcAmount * arcSign - home1.x,
            translateY: midY + perpY * arcAmount * arcSign - home1.y,
          })
          .add({
            translateX: pos2.x - home1.x,
            translateY: pos2.y - home1.y,
            complete: () => {
              const tempNamedPosition = dancer1.currentNamedPosition
              const tempPosition = { ...dancer1.position }
              dancer1.currentNamedPosition = dancer2.currentNamedPosition
              dancer1.position = dancer2.position
              dancer2.currentNamedPosition = tempNamedPosition
              dancer2.position = tempPosition
            },
          })

        const dancer2Timeline = anime.timeline({
          targets: dancer2.targetId,
          duration: (numBeats / 2) * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        // dancer2 travels opposite direction, so their right is the opposite perpendicular
        dancer2Timeline
          .add({
            translateX: midX - perpX * arcAmount * arcSign - home2.x,
            translateY: midY - perpY * arcAmount * arcSign - home2.y,
          })
          .add({
            translateX: pos1.x - home2.x,
            translateY: pos1.y - home2.y,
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
