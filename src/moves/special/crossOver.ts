import anime from 'animejs'
import { BEATS, Role, Turns } from '../../enums'
import { headerManager } from '../../header'
import { isActive } from '../core/isActive'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { makeTurnTimeline } from '../core/turn'
import type { DanceMasterInstance, RoleName } from '../../types'

export const crossOver = async (
  danceMaster: DanceMasterInstance,
  whosActive: RoleName,
): Promise<void> => {
  const label = whosActive === Role.FOLLOW ? 'Follows Cross Over' : 'Leads Cross Over'
  headerManager.update(label)
  const state = danceMaster.state
  const arcAmount = 15 * positionManager.scaleFactor

  const activeDancers = Object.values(state.dancers).filter((dancer) => isActive(dancer, whosActive))
  if (activeDancers.length !== 2) return

  const [dancer1, dancer2] = activeDancers
  const pos1 = positionManager.get(state.formation, dancer1.currentNamedPosition)
  const pos2 = positionManager.get(state.formation, dancer2.currentNamedPosition)
  const home1 = positionManager.get(state.formation, dancer1.role)
  const home2 = positionManager.get(state.formation, dancer2.role)

  const midX = (pos1.x + pos2.x) / 2
  const midY = (pos1.y + pos2.y) / 2

  const dx = pos2.x - pos1.x
  const dy = pos2.y - pos1.y
  const dist = Math.sqrt(dx * dx + dy * dy) || 1
  const perpX = -dy / dist
  const perpY = dx / dist

  // Phase 1: Quick rotate 45° to face each other (1 beat)
  let timelines: anime.AnimeTimelineInstance[] = []
  for (const dancer of activeDancers) {
    timelines.push(
      makeTurnTimeline(dancer, {
        turn: whosActive === Role.FOLLOW ? Turns.RIGHT : Turns.LEFT,
        degrees: 45,
        beats: 1,
      }),
    )
  }
  timelines.push(makeTickerTimeline(1))
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  // Phase 2: Move to other position without rotating (2 beats)
  timelines = []
  const dancer1Timeline = anime.timeline({
    targets: dancer1.targetId,
    duration: 1 * BEATS,
    easing: 'linear',
    autoplay: false,
  })
  dancer1Timeline
    .add({
      translateX: midX + perpX * arcAmount - home1.x,
      translateY: midY + perpY * arcAmount - home1.y,
    })
    .add({
      translateX: pos2.x - home1.x,
      translateY: pos2.y - home1.y,
      complete: () => {
        const temp = dancer1.currentNamedPosition
        dancer1.currentNamedPosition = dancer2.currentNamedPosition
        dancer2.currentNamedPosition = temp
      },
    })

  const dancer2Timeline = anime.timeline({
    targets: dancer2.targetId,
    duration: 1 * BEATS,
    easing: 'linear',
    autoplay: false,
  })
  dancer2Timeline
    .add({
      translateX: midX - perpX * arcAmount - home2.x,
      translateY: midY - perpY * arcAmount - home2.y,
    })
    .add({
      translateX: pos1.x - home2.x,
      translateY: pos1.y - home2.y,
    })

  timelines.push(dancer1Timeline, dancer2Timeline, makeTickerTimeline(2))
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  // Phase 3: Quick rotate to face center at new position (1 beat)
  timelines = []
  for (const [dancer, targetRotation] of [[dancer1, pos2.rotation], [dancer2, pos1.rotation]] as const) {
    timelines.push(makeTurnTimeline(dancer, { to: targetRotation, turn: Turns.SHORTEST, beats: 1 }))
  }
  timelines.push(makeTickerTimeline(1))
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

export const followsCrossOver = (danceMaster: DanceMasterInstance): Promise<void> =>
  crossOver(danceMaster, Role.FOLLOW)
export const leadsCrossOver = (danceMaster: DanceMasterInstance): Promise<void> =>
  crossOver(danceMaster, Role.LEAD)
