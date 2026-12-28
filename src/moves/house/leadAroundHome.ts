import { headerManager } from '../../header'
import { computeCoupleCircleParams, leadAroundCircularStep } from './coupleCircle'
import type { DanceMasterInstance } from '../../types'

const STEPS_PER_CIRCLE = 8
const ANGLE_PER_STEP = (2 * Math.PI) / STEPS_PER_CIRCLE

export const leadAroundHome = async (
  danceMaster: DanceMasterInstance,
  numSteps: number,
  beatsPerStep: number,
): Promise<void> => {
  headerManager.update('Lead Around Home')
  headerManager.freeze()

  // Compute circle params from current positions (e.g. after half chain, couples are opposite)
  const { couples, formationCenter } = computeCoupleCircleParams(danceMaster)

  // Walk CW for numSteps back toward home
  for (let step = 1; step <= numSteps; step++) {
    const isLast = step === numSteps
    await leadAroundCircularStep(
      danceMaster, couples, formationCenter, step * ANGLE_PER_STEP, 1, beatsPerStep, isLast,
    )
  }

  headerManager.unfreeze()
}
