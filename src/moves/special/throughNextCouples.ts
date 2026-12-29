import { Couples, EndFacing, Formations, MoveTraits } from '../../enums'
import { travel, wait } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'
import { titleFor } from '../core/title'
import { makeWay } from './makeWay'
import type { Group } from '../core/title'

const NUM_BEATS = 16
/** How long the leads wait to let the follows go ahead */
const FOLLOWS_AHEAD_BEATS = 1.5
const MAKE_WAY_DISTANCE = 32

// The way the follows go, in full-size pixels from the middle of the set, as seen from their own place: through the
// couple on their left, around the lead there, and across through the opposite couple. Leads go the mirror image.
const PATH = [
  { ahead: -80, right: -50 },
  { ahead: 0, right: -200 },
  { ahead: 45, right: -292 },
  { ahead: 135, right: -300 },
  { ahead: 205, right: -215 },
  { ahead: 160, right: -110 },
  { ahead: 65, right: 0 },
  { ahead: 5, right: 110 },
  { ahead: 0, right: 200 },
  { ahead: -45, right: 292 },
  { ahead: -135, right: 300 },
  { ahead: -205, right: 200 },
]

/**
 * The follows of two couples pass through the couple on their left and around the lead, then across and through the
 * opposite couple to their places. The leads do the same to the right, just behind them.
 */
const throughNextCouples = (couples: Group, title: string): Promise<void> =>
  perform(
    (dancer) => {
      if (!isActive(dancer, couples)) return makeWay(dancer, { beats: NUM_BEATS, distance: MAKE_WAY_DISTANCE })
      const danceMaster = getDanceMaster()
      const spot = spotOf(dancer)
      const isLead = danceMaster.isLead(spot)
      const mirror = isLead ? -1 : 1
      const points = PATH.map(({ ahead, right }) => pointSeenFrom(spot, { ahead, right: right * mirror }))
      const home = positionManager.get(danceMaster.state.formation, spot)
      const holdBack = wait(FOLLOWS_AHEAD_BEATS)
      const dance = travel([...points, home], { beats: NUM_BEATS - FOLLOWS_AHEAD_BEATS, endFacing: EndFacing.CENTER })
      return isLead ? [holdBack, dance] : [dance, holdBack]
    },
    { title: titleFor(couples, title) },
  )

export const topsThroughSides = (): Promise<void> => throughNextCouples(Couples.TOPS, 'Pass Through the Sides')
export const sidesThroughTops = (): Promise<void> => throughNextCouples(Couples.SIDES, 'Pass Through the Tops')

declareTraits([topsThroughSides, sidesThroughTops], MoveTraits.SPINS)

declareFormation([topsThroughSides, sidesThroughTops], Formations.EIGHT_HAND_SQUARE)
