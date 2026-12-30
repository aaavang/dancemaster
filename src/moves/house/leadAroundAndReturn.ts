import { MoveTraits, Pivots, Turns } from '../../enums'
import { orbit, turn } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { perform } from '../core/perform'
import { leadOnceAround, lineUpAtHome, spotAfterLeading } from './leadingAround'

/** Couples walk once around the set side by side, turn around and walk back the other way */
export const leadAroundAndReturn = (): Promise<void> =>
  perform(
    (dancer) => [
      ...leadOnceAround(dancer),
      turn(Turns.RIGHT, 180, { beats: 2 }),
      orbit(Pivots.SET_CENTER, Turns.RIGHT, 360, { beats: 14 }),
      lineUpAtHome(dancer),
    ],
    { title: 'Lead Around and Return', endsOn: spotAfterLeading },
  )

declareTraits([leadAroundAndReturn], MoveTraits.SPINS)

declareFormation([leadAroundAndReturn], ...PARTNERS_SIDE_BY_SIDE)
