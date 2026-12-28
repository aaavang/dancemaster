import anime from 'animejs'
import { BEATS } from '../../enums'
import { positionManager } from '../core/positions'
import type { DanceMasterInstance, Dancer, Position } from '../../types'

export const goToPosition = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  targetPositionName: Position,
): Promise<unknown> => {
  const homePosition = positionManager.get(danceMaster.state.formation, dancer.role)
  const targetPosition = positionManager.get(danceMaster.state.formation, targetPositionName)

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
