import { Easings, EndFacing, StepDirections } from '../../enums'
import { face, step } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { WITH_COUPLES } from '../core/formationSets'
import { perform } from '../core/perform'
import type { Action } from '../core/actions'

const BOW_DISTANCE = 12
const bow: Action[] = [
  step(StepDirections.FORWARD, BOW_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
  step(StepDirections.BACK, BOW_DISTANCE, { beats: 1, easing: Easings.SMOOTH }),
]

/** After changing places with your partner: bow to them, turn and bow to your new partner, then face the center */
export const bowToNewPartner = (): Promise<void> =>
  perform([...bow, face(EndFacing.CORNER, { beats: 2 }), ...bow, face(EndFacing.CENTER, { beats: 2 })], {
    title: 'Bow to New Partner',
  })

declareFormation([bowToNewPartner], ...WITH_COUPLES)
