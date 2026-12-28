import anime from 'animejs'
import { BEATS, Directions, Relationships } from '../../enums'
import { headerManager } from '../../header'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import type { DanceMasterInstance, Direction } from '../../types'

export const pullByCorner = async (
  danceMaster: DanceMasterInstance,
  direction: Direction = Directions.RIGHT,
  numBeats = 2,
): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update(`Pull By Corner ${direction === Directions.RIGHT ? 'Right' : 'Left'}`)
  const timelines: anime.AnimeTimelineInstance[] = []
  const arcSign = direction === Directions.RIGHT ? 1 : -1
  const arcAmount = 15 * positionManager.scaleFactor

  // Pair each dancer with their corner; track which pairs we've already processed
  const processed = new Set<string>()

  for (const dancer of Object.values(state.dancers)) {
    if (processed.has(dancer.role)) continue
    const cornerPosName = danceMaster.getPositionNameFromRelationship(
      dancer.currentNamedPosition,
      Relationships.CORNER,
    )
    const corner = Object.values(state.dancers).find(d => d.currentNamedPosition === cornerPosName)
    if (!corner) continue
    processed.add(dancer.role)
    processed.add(corner.role)

    const pos1 = positionManager.get(state.formation, dancer.currentNamedPosition)
    const pos2 = positionManager.get(state.formation, corner.currentNamedPosition)
    const home1 = positionManager.get(state.formation, dancer.role)
    const home2 = positionManager.get(state.formation, corner.role)

    const midX = (pos1.x + pos2.x) / 2
    const midY = (pos1.y + pos2.y) / 2

    const dx = pos2.x - pos1.x
    const dy = pos2.y - pos1.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    const perpX = -dy / dist
    const perpY = dx / dist

    const dancer1Timeline = anime.timeline({
      targets: dancer.targetId,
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
          const tempNamedPosition = dancer.currentNamedPosition
          const tempPosition = { ...dancer.position }
          dancer.currentNamedPosition = corner.currentNamedPosition
          dancer.position = corner.position
          corner.currentNamedPosition = tempNamedPosition
          corner.position = tempPosition
        },
      })

    const dancer2Timeline = anime.timeline({
      targets: corner.targetId,
      duration: (numBeats / 2) * BEATS,
      easing: 'linear',
      autoplay: false,
    })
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
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}
