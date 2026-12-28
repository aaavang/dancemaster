import { MoveTraits, Pivots, Relationships, Turns } from '../../enums'
import { face, orbit, rotateAround, together, turn, walkTo } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { relatedSpot, spotOf } from '../core/spots'
import type { Dancer, DanceMasterInstance, Point } from '../../types'

// Partners walk side by side, this far either side of the middle of their couple
const PARTNER_OFFSET = 50
const JOINING_DEGREES = 60

/** Where a dancer would stand with their partner beside them on a line out from the center, leads on the inside */
function placeOnRing(danceMaster: DanceMasterInstance, dancer: Dancer): Point {
  const { formation } = danceMaster.state
  const { setCenter, scaleFactor } = positionManager
  const own = positionManager.get(formation, spotOf(dancer))
  const partner = positionManager.get(formation, relatedSpot(danceMaster, dancer, Relationships.PARTNER))
  const middle = { x: (own.x + partner.x) / 2 - setCenter.x, y: (own.y + partner.y) / 2 - setCenter.y }
  const radius = Math.hypot(middle.x, middle.y)
  const isInside = danceMaster.isLead(spotOf(dancer))
  const scale = (radius + (isInside ? -1 : 1) * PARTNER_OFFSET * scaleFactor) / radius
  return { x: setCenter.x + middle.x * scale, y: setCenter.y + middle.y * scale }
}

/** Couples walk around the set side by side, turn around and walk back */
export const leadAround = (danceMaster: DanceMasterInstance): Promise<void> => {
  const { formation } = danceMaster.state
  return perform(
    danceMaster,
    (dancer) => {
      const home = positionManager.get(formation, dancer.role)
      const centerHeading = positionManager.get(formation, spotOf(dancer)).rotation
      return [
        orbit(Pivots.SET_CENTER, Turns.LEFT, JOINING_DEGREES, {
          beats: 2,
          endAt: rotateAround(
            placeOnRing(danceMaster, dancer),
            positionManager.setCenter,
            Turns.LEFT,
            JOINING_DEGREES,
          ),
          // Face along the ring, with the center on your left
          endFacing: centerHeading + 90 - JOINING_DEGREES,
        }),
        orbit(Pivots.SET_CENTER, Turns.LEFT, 360 - JOINING_DEGREES, { beats: 10 }),
        turn(Turns.RIGHT, 180, { beats: 4 }),
        orbit(Pivots.SET_CENTER, Turns.RIGHT, 360, { beats: 12 }),
        together([walkTo(home, { beats: 4 })], [face(home.rotation, { beats: 4 })]),
      ]
    },
    { title: 'Lead Around' },
  )
}

declareTraits([leadAround], MoveTraits.SPINS)
