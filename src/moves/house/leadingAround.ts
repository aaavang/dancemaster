import { EndFacing, Pivots, Relationships, Turns } from '../../enums'
import { orbit, rotateAround } from '../core/actions'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { dancerOn, relatedSpot, spotOf } from '../core/spots'
import { forwardOffset, headingForEndFacing, shortestTurn } from '../core/turn'
import { samePlaceBeside } from '../core/whereabouts'
import type { Action } from '../core/actions'
import type { Dancer, Point, Position } from '../../types'

// How far couples have gone around the set by the time they are side by side
export const JOINING_DEGREES = 60
// Partners walk closer together than they stand at home
const WALKING_DISTANCE = 100

/** The point halfway between a dancer's place and their partner's */
export function middleOfCouple(dancer: Dancer): Point {
  const { formation } = getDanceMaster().state
  const place = positionManager.get(formation, spotOf(dancer))
  const partnerPlace = positionManager.get(formation, relatedSpot(dancer, Relationships.PARTNER))
  return { x: (place.x + partnerPlace.x) / 2, y: (place.y + partnerPlace.y) / 2 }
}

/**
 * Couples set off around the set, anticlockwise, and line up side by side on the way with the lead's place on the
 * inside. They move closer together as well. Takes 2 beats.
 */
export const joinPartner = (dancer: Dancer): Action => {
  const danceMaster = getDanceMaster()
  const place = positionManager.get(danceMaster.state.formation, spotOf(dancer))
  const middle = middleOfCouple(dancer)
  const isInside = danceMaster.isLead(spotOf(dancer))
  const towardCenter = forwardOffset(
    place.rotation,
    ((isInside ? 1 : -1) * WALKING_DISTANCE * positionManager.scaleFactor) / 2,
  )
  const besidePartner = { x: middle.x + towardCenter.x, y: middle.y + towardCenter.y }

  // Being side by side takes a quarter turn right, less how far around the set the couple has gone left
  return orbit(Pivots.PARTNER, Turns.RIGHT, 90 - JOINING_DEGREES, {
    beats: 2,
    carried: { pivot: Pivots.SET_CENTER, turn: Turns.LEFT, degrees: JOINING_DEGREES },
    endAt: rotateAround(besidePartner, positionManager.setCenter, Turns.LEFT, JOINING_DEGREES),
    endFacing: place.rotation + 90 - JOINING_DEGREES,
  })
}

/** Couples line up side by side, and walk once around the set in 14 beats */
export const leadOnceAround = (dancer: Dancer): Action[] => [
  joinPartner(dancer),
  orbit(Pivots.SET_CENTER, Turns.LEFT, 360 - JOINING_DEGREES, { beats: 12 }),
]

/** The places couples started leading around from, with the lead on the left, even if they had switched before */
export const spotAfterLeading = (dancer: Dancer): Position => {
  const danceMaster = getDanceMaster()
  const [spot, partnerSpot] = [spotOf(dancer), relatedSpot(dancer, Relationships.PARTNER)]
  const isLead = danceMaster.isLead(dancer.role)
  const isWithAnother = isLead !== danceMaster.isLead(dancerOn(partnerSpot).role)
  return isWithAnother && isLead !== danceMaster.isLead(spot) ? partnerSpot : spot
}

/** From side by side, where they started leading around, couples turn and space out into the places they came from */
export const lineUpAtHome = (dancer: Dancer): Action => {
  const danceMaster = getDanceMaster()
  const { formation } = danceMaster.state
  const place = positionManager.get(formation, spotOf(dancer))
  const homeSpot = spotAfterLeading(dancer)
  const home = samePlaceBeside(dancer, homeSpot)

  // Inside dancers have their partner behind them, seen from the center
  const isInside = danceMaster.isLead(spotOf(dancer))
  const partnerHeading = place.rotation + (isInside ? 180 : 0)
  const homePartnerHeading = headingForEndFacing(EndFacing.PARTNER, homeSpot)!
  const { turn, degrees } = shortestTurn(partnerHeading, homePartnerHeading)

  return orbit(middleOfCouple(dancer), turn, degrees, { beats: 2, endAt: home, endFacing: home.rotation })
}
