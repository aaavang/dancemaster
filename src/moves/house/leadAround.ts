import { MoveTraits } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { leadOnceAround, lineUpAtHome } from './leadingAround'
import type { DanceMasterInstance } from '../../types'

/** Couples walk once around the set side by side, back to their places */
export const leadAround = (danceMaster: DanceMasterInstance): Promise<void> =>
  perform(
    danceMaster,
    (dancer) => [...leadOnceAround(danceMaster, dancer), lineUpAtHome(danceMaster, dancer)],
    { title: 'Lead Around' },
  )

declareTraits([leadAround], MoveTraits.SPINS)
