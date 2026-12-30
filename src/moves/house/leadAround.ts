import { MoveTraits } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { leadOnceAround, lineUpAtHome, spotAfterLeading } from './leadingAround'

/** Couples walk once around the set side by side, back to their places */
export const leadAround = (): Promise<void> =>
  perform((dancer) => [...leadOnceAround(dancer), lineUpAtHome(dancer)], {
    title: 'Lead Around',
    endsOn: spotAfterLeading,
  })

declareTraits([leadAround], MoveTraits.SPINS)

declareFormation([leadAround], ...PARTNERS_SIDE_BY_SIDE)
