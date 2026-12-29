import { Directions, Formations, Role, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { bulgeOf } from '../core/floor'
import { SQUARE_SETS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters, spotOf } from '../core/spots'
import { headingBetween } from '../core/turn'
import type { Dancer, Position, RoleName } from '../../types'

// Both dancers curve towards the middle of the set, to get past whoever is standing between them. One goes much
// further in, so the other can get past too.
// These are in full-size pixels from the straight line.
const INSIDE = 91
const OUTSIDE = 15
// With only two couples, the next one is across the set, and the two who change pass each other in the middle
const ACROSS = 45

const isInTopPlace = (dancer: Dancer) => spotOf(dancer).includes('-top-')

/** The same place in the couple yours changes with: first tops with first sides, second tops with second sides */
function spotInNextCouple(dancer: Dancer): Position {
  if (getDanceMaster().state.formation === Formations.TWO_FACING_TWO) {
    return spotAfterQuarters(dancer, Directions.LEFT, 2)
  }
  return spotAfterQuarters(dancer, isInTopPlace(dancer) ? Directions.LEFT : Directions.RIGHT, 1)
}

/** Leads pass right shoulders and follows pass left shoulders */
const changeWithNextCouple = (whosActive: RoleName): Promise<void> =>
  perform(
    (dancer) => {
      const isTop = isInTopPlace(dancer)
      const { formation } = getDanceMaster().state
      const from = positionManager.get(formation, spotOf(dancer))
      const to = positionManager.get(formation, spotInNextCouple(dancer))
      const goesInside = isTop === (whosActive === Role.FOLLOW)
      const isAcross = formation === Formations.TWO_FACING_TWO
      const curve = isAcross ? ACROSS : goesInside ? INSIDE : OUTSIDE
      const walk = walkTo(to, {
        beats: 4,
        // From the tops' places, the middle of the set is on the right on the way to the next couple for follows and
        // leads alike, and from the sides' places it's on the left
        veer: isTop ? Turns.RIGHT : Turns.LEFT,
        bulge: bulgeOf(curve, from, to),
      })
      return [
        together([walk], [
          face(headingBetween(from, to), { beats: 1 }),
          face(headingBetween(from, to), { beats: 1 }),
          face(to.rotation, { beats: 2 }),
        ]),
      ]
    },
    { title: `${whosActive === Role.LEAD ? 'Leads' : 'Follows'} Change Places`, whosActive },
  )

export const leadsChangeWithNextCouple = (): Promise<void> => changeWithNextCouple(Role.LEAD)
export const followsChangeWithNextCouple = (): Promise<void> => changeWithNextCouple(Role.FOLLOW)

declareFormation([followsChangeWithNextCouple, leadsChangeWithNextCouple], ...SQUARE_SETS)
