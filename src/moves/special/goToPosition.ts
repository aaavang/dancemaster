import anime from 'animejs'
import { BEATS } from '../../enums'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import type { Dancer, Position } from '../../types'

export const goToPosition = (dancer: Dancer, targetPositionName: Position): Promise<unknown> => {
  const { formation } = getDanceMaster().state
  const homePosition = positionManager.get(formation, dancer.role)
  const targetPosition = positionManager.get(formation, targetPositionName)

  const diffX = targetPosition.x - homePosition.x
  const diffY = targetPosition.y - homePosition.y

  const timeline = anime.timeline({
    targets: dancer.targetId,
    duration: 2 * BEATS,
    easing: 'linear',
    autoplay: false,
  })

  timeline.add({
    translateX: diffX,
    translateY: diffY,
    complete: () => {
      dancer.currentNamedPosition = targetPositionName
    },
  })

  timeline.play()

  return timeline.finished
}
