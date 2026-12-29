import { EndFacing, Formations, MoveTraits, Pivots, Role, Turns } from '../../enums'
import { orbit, rotateAround, travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotOf } from '../core/spots'
import { forwardOffset } from '../core/turn'

// In full-size pixels from the middle of the set
const INSIDE_DISTANCE = 75
const OUTSIDE_DISTANCE = 170

// How far around from their own place dancers join in, and how far around they leave for home again
const INSIDE_DEGREES = { join: 45, leave: 315 }
// Behind or ahead of the middle of their place, so partners don't cross on the way in or out
const OUTSIDE_LEAD_DEGREES = { join: 10, leave: 280 }
const OUTSIDE_FOLLOW_DEGREES = { join: 45, leave: 350 }

/** With left hands in the middle, four dancers lead their partners around the set beside them */
const wheel = (inside: typeof Role.LEAD | typeof Role.FOLLOW, title: string): Promise<void> =>
  perform(
    (dancer) => {
      const { setCenter, scaleFactor } = positionManager
      const place = positionManager.get(getDanceMaster().state.formation, spotOf(dancer))
      const isLead = getDanceMaster().isLead(spotOf(dancer))
      const isInside = isLead === (inside === Role.LEAD)
      const outside = isLead ? OUTSIDE_LEAD_DEGREES : OUTSIDE_FOLLOW_DEGREES
      const { join, leave } = isInside ? INSIDE_DEGREES : outside
      const distance = (isInside ? INSIDE_DISTANCE : OUTSIDE_DISTANCE) * scaleFactor
      const out = forwardOffset(place.rotation + 180, distance)
      const start = rotateAround({ x: setCenter.x + out.x, y: setCenter.y + out.y }, setCenter, Turns.LEFT, join)
      return [
        // Anticlockwise, with the middle on your left
        travel([start], { beats: 2, endFacing: place.rotation + 90 - join }),
        orbit(Pivots.SET_CENTER, Turns.LEFT, leave - join, { beats: 8 }),
        travel([place], { beats: 2, endFacing: EndFacing.PARTNER }),
      ]
    },
    { title },
  )

export const followsWheelWithPartner = (): Promise<void> => wheel(Role.FOLLOW, 'Follows Lead Partners Around')
export const leadsWheelWithPartner = (): Promise<void> => wheel(Role.LEAD, 'Leads Lead Partners Around')

declareTraits([followsWheelWithPartner, leadsWheelWithPartner], MoveTraits.SPINS)

declareFormation([followsWheelWithPartner], ...SQUARE_SETS)
declareFormation(
  [leadsWheelWithPartner],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.THREE_COUPLE_RING,
  Formations.SIX_COUPLE_RING,
)
