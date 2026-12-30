import { EndFacing, Relationships, Turns } from '../../enums'
import { face, pointAlongWalk, together, turn, wait, walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { SPOT_TOLERANCE, relatedSpot, spotOf } from '../core/spots'
import { headingBetween, headingForEndFacing, normalizeHeading, oppositeTurn, shortestTurn } from '../core/turn'
import { distanceBetween, poseOf, samePlaceBeside } from '../core/whereabouts'
import type { Action } from '../core/actions'
import type { Dancer, EndFacingType, LeftOrRight, Position } from '../../types'

const BEATS_PER_SWING = 2
// Dancers start turning to their partner before anyone moves, and do the rest of the turn during the first swing
const HEAD_START_BEATS = 0.25
const HEAD_START_PART = 0.25
// Enough to clear your partner without crowding the middle of the set
const BULGE = 0.2
// Facing the centre, the first swing is about 212 degrees. Much more than that would be a rush.
const MOST_FIRST_SWING_DEGREES = 218

/** How close partners may get as one swings past the other. They face each other, so it's the length of a side. */
const CLEARANCE = 76
const WALK_SAMPLES = 10

/** Whether there's room for partners to swing past each other from where they are now, such as after advancing */
const hasRoomHere = (dancer: Dancer, direction: LeftOrRight): boolean => {
  const danceMaster = getDanceMaster()
  const nextPlace = (spot: Position) => danceMaster.getNextPositionNameOfSameRole(direction, spot)
  const walk = { veer: oppositeTurn(direction), bulge: BULGE }
  const place = (spot: Position) => samePlaceBeside(dancer, spot)
  /** One dancer goes on to the next place, past their partner */
  const passes = (from: Position, partner: Position) =>
    Array.from({ length: WALK_SAMPLES + 1 }, (_, i) => pointAlongWalk(place(from), place(nextPlace(from)), walk, i / WALK_SAMPLES))
      .every((point) => distanceBetween(point, place(partner)) >= CLEARANCE * positionManager.scaleFactor)
  const [spot, partner] = [spotOf(dancer), relatedSpot(dancer, Relationships.PARTNER)]
  const [first, second] = danceMaster.isLead(spot) === (direction === Turns.RIGHT) ? [spot, partner] : [partner, spot]
  return passes(first, second) && passes(second, nextPlace(first))
}

interface HouseOptions {
  /** How far to go. All the way around is 8, and couples are only side by side again after an even number. */
  eighths: number
  endFacing?: EndFacingType
}

/**
 * Couples go around the set one swing at a time. One partner turns on the spot while swinging the other past them
 * into the next place, then they swap jobs. Going RIGHT, the dancer in the lead's place moves first.
 */
export const houseSwings = (
  dancer: Dancer,
  direction: LeftOrRight,
  { eighths, endFacing = EndFacing.NO_CHANGE }: HouseOptions,
): Action[] => {
  const danceMaster = getDanceMaster()
  const isRoomy = hasRoomHere(dancer, direction)
  const place = (spot: Position) =>
    isRoomy ? samePlaceBeside(dancer, spot) : positionManager.get(danceMaster.state.formation, spot)
  const nextPlace = (spot: Position) => danceMaster.getNextPositionNameOfSameRole(direction, spot)

  let spot = spotOf(dancer)
  let partnerSpot = relatedSpot(dancer, Relationships.PARTNER)
  let isMyTurn = danceMaster.isLead(spot) === (direction === Turns.RIGHT)

  /** How far someone has to turn to face their partner */
  const turnToPartner = (from: Position, to: Position) => {
    const someone = Object.values(danceMaster.state.dancers).find((d) => spotOf(d) === from)
    const heading = headingBetween(place(from), place(to))
    return shortestTurn(someone?.arrowAngle ?? heading, heading, direction)
  }
  const myTurnIn = turnToPartner(spot, partnerSpot)
  const isFaceToFace = myTurnIn.degrees < 1 && turnToPartner(partnerSpot, spot).degrees < 1
  const headStart = isFaceToFace ? 0 : HEAD_START_BEATS
  const headStartDegrees = myTurnIn.degrees * HEAD_START_PART
  const actions: Action[] = []

  /** How far there is left to turn after the head start */
  const firstSwingDegrees = (lookAt: number) => {
    const headStartSign = myTurnIn.turn === Turns.RIGHT ? 1 : -1
    const left = lookAt - (dancer.arrowAngle + headStartSign * headStartDegrees)
    return normalizeHeading(direction === Turns.RIGHT ? left : -left)
  }

  for (let i = 1; i <= eighths; i++) {
    const beats = i === 1 ? BEATS_PER_SWING - headStart : BEATS_PER_SWING
    const [from, partnerFrom] = [place(spot), place(partnerSpot)]
    if (isMyTurn) spot = nextPlace(spot)
    else partnerSpot = nextPlace(partnerSpot)

    // Look at your partner from the end of the first swing on. With a special ending, turn out during the last swing.
    const walk = { veer: oppositeTurn(direction), bulge: BULGE }
    const headingToPartner = (progress: number) =>
      isMyTurn
        ? headingBetween(pointAlongWalk(from, place(spot), walk, progress), partnerFrom)
        : headingBetween(from, pointAlongWalk(partnerFrom, place(partnerSpot), walk, progress))
    const endHeading = i === eighths ? headingForEndFacing(endFacing, spot) : null
    const lookAt = endHeading ?? headingToPartner(1)

    // Dancers with their back to their partner can't catch up with the swing, so they meet them at the end of it instead
    const isRushed = i === 1 && !isFaceToFace && firstSwingDegrees(lookAt) > MOST_FIRST_SWING_DEGREES
    if (i === 1 && !isFaceToFace) {
      actions.push(isRushed ? wait(headStart) : turn(myTurnIn.turn, headStartDegrees, { beats: headStart }))
    }
    const look = [face(lookAt, { beats, direction: isRushed ? undefined : direction })]

    // Without room to stay where everyone is, the ones who turn on the spot go out to their places meanwhile
    const isMovingOut = i === 1 && !isMyTurn && distanceBetween(poseOf(dancer), from) > SPOT_TOLERANCE
    actions.push(
      ...(isMyTurn
        ? [together([walkTo(place(spot), { beats, ...walk })], look)]
        : isMovingOut
          ? [together([walkTo(from, { beats })], look)]
          : look),
    )
    isMyTurn = !isMyTurn
  }
  return actions
}

/** The dancer who moves first goes on to the next place on every other swing, and their partner on the ones between */
const spotAfterSwings = (dancer: Dancer, direction: LeftOrRight, eighths: number): Position => {
  const danceMaster = getDanceMaster()
  let spot = spotOf(dancer)
  const isFirst = danceMaster.isLead(spot) === (direction === Turns.RIGHT)
  const places = isFirst ? Math.ceil(eighths / 2) : Math.floor(eighths / 2)
  for (let i = 0; i < places; i++) spot = danceMaster.getNextPositionNameOfSameRole(direction, spot)
  return spot
}

export const houseAround = (
  direction: LeftOrRight,
  { title, ...options }: HouseOptions & { title: string },
): Promise<void> =>
  perform((dancer) => houseSwings(dancer, direction, options), {
    title,
    endsOn: (dancer) => spotAfterSwings(dancer, direction, options.eighths),
  })
