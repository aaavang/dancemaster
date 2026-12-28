import { MoveTraits, Pivots, Turns } from '../../enums'
import { orbit, turn } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { leadOnceAround, lineUpAtHome } from './leadingAround'
import type { DanceMasterInstance } from '../../types'

/** Couples walk once around the set side by side, turn around and walk back the other way */
export const leadAroundAndReturn = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(
    danceMaster,
    (dancer) => [
      ...leadOnceAround(danceMaster, dancer),
      turn(Turns.RIGHT, 180, { beats: 4 }),
      orbit(Pivots.SET_CENTER, Turns.RIGHT, 360, { beats: 12 }),
      lineUpAtHome(danceMaster, dancer),
    ],
    { title: 'Lead Around and Return' },
  )

declareTraits([leadAroundAndReturn], MoveTraits.SPINS)
