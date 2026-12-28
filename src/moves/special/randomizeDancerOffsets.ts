import { MoveTraits, Positions } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import type { DanceMasterInstance } from '../../types'

export const randomizeDancerOffsets = (danceMaster: DanceMasterInstance): Promise<void> => {
  const min = -1
  const max = 1
  const offsetScale = 100 * positionManager.scaleFactor
  for (const dancer of Object.values(danceMaster.state.dancers)) {
    dancer.currentPose = {
      x: (Math.random() * (max - min) + min) * offsetScale,
      y: (Math.random() * (max - min) + min) * offsetScale,
      rotation: Math.random() * 360,
    }
    dancer.currentNamedPosition = Positions.OUT_OF_POSITION
    dancer.elem.style.transform = `translateX(${dancer.currentPose.x}px) translateY(${dancer.currentPose.y}px)`
    dancer.arrowElem.style.transform = `rotate(${dancer.currentPose.rotation}deg)`
  }
  return Promise.resolve()
}

declareTraits([randomizeDancerOffsets], MoveTraits.UNCHECKED)
