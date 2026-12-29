import { Couples, EndFacing, Formations, MoveTraits, Role } from '../../enums'
import { travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'
import { makeWay } from './makeWay'

type Group = typeof Couples.TOPS | typeof Couples.SIDES

const NUM_BEATS = 16
const MAKE_WAY_DISTANCE = 30

// Through the couple on the left, around their lead, back through and around their follow. In full-size pixels from the
// middle of the set, as seen from the lead's place.
const PATH = [
  { ahead: -65, right: -115 },
  { ahead: 0, right: -200 },
  { ahead: 40, right: -290 },
  { ahead: 130, right: -300 },
  { ahead: 205, right: -215 },
  { ahead: 152, right: -137 },
  { ahead: 70, right: -105 },
  { ahead: 0, right: -200 },
  { ahead: -40, right: -290 },
  { ahead: -130, right: -300 },
  { ahead: -205, right: -205 },
]

/** The leads of two couples dance a figure of eight around the couple on their left, who step apart to let them in */
const figureOfEight = (couples: Group, title: string): Promise<void> =>
  perform(
    (dancer) => {
      if (!isActive(dancer, couples)) return makeWay(dancer, { beats: NUM_BEATS, distance: MAKE_WAY_DISTANCE })
      if (!isActive(dancer, Role.LEAD)) return []
      const spot = spotOf(dancer)
      const home = positionManager.get(getDanceMaster().state.formation, spot)
      return [
        travel([...PATH.map((point) => pointSeenFrom(spot, point)), home], {
          beats: NUM_BEATS,
          endFacing: EndFacing.CENTER,
        }),
      ]
    },
    { title },
  )

export const topLeadsFigureOfEight = (): Promise<void> => figureOfEight(Couples.TOPS, 'Top Leads Figure of Eight')
export const sideLeadsFigureOfEight = (): Promise<void> => figureOfEight(Couples.SIDES, 'Side Leads Figure of Eight')

declareTraits([topLeadsFigureOfEight, sideLeadsFigureOfEight], MoveTraits.SPINS)

declareFormation([topLeadsFigureOfEight, sideLeadsFigureOfEight], Formations.EIGHT_HAND_SQUARE)
