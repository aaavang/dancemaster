import { DancerLayouts, EndFacing, MoveTraits } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { getDanceMaster } from '../core/registry'
import { chain } from './chain'
import type { EndFacingType } from '../../types'

/** One step for every spot in the set, so everyone gets back to where they started */
const stepsAllTheWay = () => DancerLayouts[getDanceMaster().state.formation].length

export const fullChain = (endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain({ title: 'Full Chain', numSteps: stepsAllTheWay(), endFacing })

export const reverseFullChain = (endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> =>
  chain({
    title: 'Reverse Full Chain',
    numSteps: stepsAllTheWay(),
    reverse: true,
    endFacing,
  })

export const fullChainInBeats = (totalBeats: number, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  const numSteps = stepsAllTheWay()
  return chain({ title: 'Full Chain', numSteps, beatsPerStep: totalBeats / numSteps, endFacing })
}

declareTraits([fullChain, reverseFullChain], MoveTraits.SPINS)

declareFormation([fullChain, reverseFullChain], ...PARTNERS_SIDE_BY_SIDE)
