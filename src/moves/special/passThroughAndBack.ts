import { Couples, Formations } from '../../enums'
import { travel } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { TWO_COUPLES_DISTANCE } from '../core/places'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'
import type { CouplesName } from '../../types'

// In full-size pixels from the line down the middle
const INSIDE = 45
const OUTSIDE = 128

/**
 * Two couples advance to each other's places, one between the partners of the other, and back again without turning
 * around. The couple who went on the outside come back between the others.
 */
const passThroughAndBack = (insideFirst: CouplesName, title: string): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotOf(dancer)
      const danceMaster = getDanceMaster()
      const side = danceMaster.isLead(spot) ? -1 : 1
      const [there, back] = isActive(dancer, insideFirst) ? [INSIDE, OUTSIDE] : [OUTSIDE, INSIDE]
      const at = (ahead: number, right: number) => pointSeenFrom(spot, { ahead, right: side * right })
      return [
        travel([at(-60, there), at(60, there), at(TWO_COUPLES_DISTANCE, (there + back) / 2)], { beats: 4, keepFacing: true }),
        travel([at(60, back), at(-60, back), positionManager.get(danceMaster.state.formation, spot)], {
          beats: 4,
          keepFacing: true,
        }),
      ]
    },
    { title },
  )

export const firstTopsPassThroughAndBack = (): Promise<void> =>
  passThroughAndBack(Couples.FIRST_TOPS, 'First Couple Down the Centre')
export const secondTopsPassThroughAndBack = (): Promise<void> =>
  passThroughAndBack(Couples.SECOND_TOPS, 'Second Couple Up the Centre')

declareFormation([firstTopsPassThroughAndBack, secondTopsPassThroughAndBack], Formations.TWO_FACING_TWO)
