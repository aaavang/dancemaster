import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { chain } from './chain'
import type { DanceMasterInstance, EndFacingType } from '../../types'

/** One step for every spot in the set, so everyone gets back to where they started */
const stepsAllTheWay = (danceMaster: DanceMasterInstance) => DancerLayouts[danceMaster.state.formation].length

export const fullChain = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain(danceMaster, { title: 'Full Chain', numSteps: stepsAllTheWay(danceMaster), endFacing })

export const reverseFullChain = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain(danceMaster, {
    title: 'Reverse Full Chain',
    numSteps: stepsAllTheWay(danceMaster),
    reverse: true,
    endFacing,
  })

export const fullChainInBeats = (danceMaster: DanceMasterInstance, totalBeats: number, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  const numSteps = stepsAllTheWay(danceMaster)
  return chain(danceMaster, { title: 'Full Chain', numSteps, beatsPerStep: totalBeats / numSteps, endFacing })
}

declareTraits([fullChain, reverseFullChain], MoveTraits.SPINS)
