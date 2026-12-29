import { MoveTraits, Positions } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'

/** Puts everyone somewhere near their place, facing any way at all, as if they were waiting for a dance to start */
export const randomizeDancerOffsets = (): Promise<void> => {
  const min = -1
  const max = 1
  const offsetScale = 100 * positionManager.scaleFactor
  for (const dancer of Object.values(getDanceMaster().state.dancers)) {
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
