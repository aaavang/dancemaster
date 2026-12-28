import { Couples, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'
import type { WhosActive } from '../../types'

const ADVANCE_DISTANCE = 100

/** Two couples advance to meet and retire while the others stand still */
const couplesAdvanceAndRetire = (whosActive: WhosActive, title: string): Promise<void> =>
  perform(
    [
      step(StepDirections.FORWARD, ADVANCE_DISTANCE, { beats: 4 }),
      step(StepDirections.BACK, ADVANCE_DISTANCE, { beats: 4 }),
    ],
    { title, whosActive },
  )

export const topsAdvanceAndRetire = (): Promise<void> =>
  couplesAdvanceAndRetire(Couples.TOPS, 'Tops Advance and Retire')
export const sidesAdvanceAndRetire = (): Promise<void> =>
  couplesAdvanceAndRetire(Couples.SIDES, 'Sides Advance and Retire')
