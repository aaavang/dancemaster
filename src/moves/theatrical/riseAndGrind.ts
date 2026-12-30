import { EndFacing } from '../../enums'
import { face, wait } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { risingStepHops } from './risingStep'
import type { FaceTarget } from '../core/actions'

const [HOPPING_BEATS, TURNING_BEATS] = [14, 2]

/** Dance the jig's rising step for 8 bars, and turn to someone else at the end */
const riseAndGrind = (endFacing: FaceTarget): Promise<void> =>
  inParts('Rise and Grind', async (part) => {
    const dancers = Object.values(getDanceMaster().state.dancers)
    await part('risingStep', () => perform([wait(HOPPING_BEATS)], {
      title: '',
      alongside: dancers.map((dancer) => risingStepHops(dancer, HOPPING_BEATS)),
    }))
    await part('turn', () => perform([face(endFacing, { beats: TURNING_BEATS })], { title: '' }))
  })

export const riseAndGrindEndFacingPartner = () => riseAndGrind(EndFacing.PARTNER)
export const riseAndGrindEndFacingCenter = () => riseAndGrind(EndFacing.CENTER)

declareFormation([riseAndGrindEndFacingPartner], ...PARTNERS_SIDE_BY_SIDE)
