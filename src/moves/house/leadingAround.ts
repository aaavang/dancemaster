import { EndFacing, Pivots, Relationships, Turns } from '../../enums'
import { orbit, rotateAround } from '../core/actions'
import { positionManager } from '../core/positions'
import { relatedSpot, spotOf } from '../core/spots'
import { forwardOffset, headingForEndFacing, shortestTurn } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, DanceMasterInstance, Point } from '../../types'

// How far couples have gone around the set by the time they are side by side
const JOINING_DEGREES = 60
// Partners walk closer together than they stand at home
const WALKING_DISTANCE = 100

/** The point halfway between a dancer's place and their partner's */
function middleOfCouple(danceMaster: DanceMasterInstance, dancer: Dancer): Point {
  const { formation } = danceMaster.state
  const place = positionManager.get(formation, spotOf(dancer))
  const partnerPlace = positionManager.get(formation, relatedSpot(danceMaster, dancer, Relationships.PARTNER))
  return { x: (place.x + partnerPlace.x) / 2, y: (place.y + partnerPlace.y) / 2 }
}

/**
 * Couples line up side by side with the lead's place on the inside, and walk once around the set in 14 beats.
 * They move closer together while lining up, and stay that close.
 */
export const leadOnceAround = (danceMaster: DanceMasterInstance, dancer: Dancer): Action[] => {
  const place = positionManager.get(danceMaster.state.formation, spotOf(dancer))
  const middle = middleOfCouple(danceMaster, dancer)
  const isInside = danceMaster.isLead(spotOf(dancer))
  const towardCenter = forwardOffset(
    place.rotation,
    ((isInside ? 1 : -1) * WALKING_DISTANCE * positionManager.scaleFactor) / 2,
  )
  const besidePartner = { x: middle.x + towardCenter.x, y: middle.y + towardCenter.y }

  return [
    // Being side by side takes a quarter turn right, less how far around the set the couple has gone left
    orbit(Pivots.PARTNER, Turns.RIGHT, 90 - JOINING_DEGREES, {
      beats: 2,
      carried: { pivot: Pivots.SET_CENTER, turn: Turns.LEFT, degrees: JOINING_DEGREES },
      endAt: rotateAround(besidePartner, positionManager.setCenter, Turns.LEFT, JOINING_DEGREES),
      endFacing: place.rotation + 90 - JOINING_DEGREES,
    }),
    orbit(Pivots.SET_CENTER, Turns.LEFT, 360 - JOINING_DEGREES, { beats: 12 }),
  ]
}

/** From side by side, where they started leading around, couples turn and space out into their home places */
export const lineUpAtHome = (danceMaster: DanceMasterInstance, dancer: Dancer): Action => {
  const { formation } = danceMaster.state
  const place = positionManager.get(formation, spotOf(dancer))
  const home = positionManager.get(formation, dancer.role)

  // Inside dancers have their partner behind them, seen from the center
  const isInside = danceMaster.isLead(spotOf(dancer))
  const partnerHeading = place.rotation + (isInside ? 180 : 0)
  const homePartnerHeading = headingForEndFacing(danceMaster, EndFacing.PARTNER, dancer.role)!
  const { turn, degrees } = shortestTurn(partnerHeading, homePartnerHeading)

  return orbit(middleOfCouple(danceMaster, dancer), turn, degrees, { beats: 2, endAt: home, endFacing: home.rotation })
}
