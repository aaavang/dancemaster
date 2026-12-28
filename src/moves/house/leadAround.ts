import { MoveTraits } from '../../enums'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { leadOnceAround, lineUpAtHome } from './leadingAround'

/** Couples walk once around the set side by side, back to their places */
export const leadAround = (): Promise<void> =>
  perform((dancer) => [...leadOnceAround(dancer), lineUpAtHome(dancer)], { title: 'Lead Around' })

declareTraits([leadAround], MoveTraits.SPINS)
