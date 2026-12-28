import { EndFacing, Relationships, Turns } from '../../enums'
import { face, pointAlongWalk, together, turn, walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import { headingBetween, headingForEndFacing, oppositeTurn, shortestTurn } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, EndFacingType, LeftOrRight, Position } from '../../types'

const BEATS_PER_SWING = 2
// Dancers start turning to their partner before anyone moves, and do the rest of the turn during the first swing
const HEAD_START_BEATS = 0.25
const HEAD_START_PART = 0.25
// Enough to clear your partner without crowding the middle of the set
const BULGE = 0.2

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
  const place = (spot: Position) => positionManager.get(danceMaster.state.formation, spot)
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
  const actions: Action[] = isFaceToFace
    ? []
    : [turn(myTurnIn.turn, myTurnIn.degrees * HEAD_START_PART, { beats: headStart })]

  for (let i = 1; i <= eighths; i++) {
    const beats = i === 1 ? BEATS_PER_SWING - headStart : BEATS_PER_SWING
    const [from, partnerFrom] = [place(spot), place(partnerSpot)]
    if (isMyTurn) spot = nextPlace(spot)
    else partnerSpot = nextPlace(partnerSpot)

    // Look at your partner from the end of the first swing on, until turning out to any special ending
    const walk = { veer: oppositeTurn(direction), bulge: BULGE }
    const headingToPartner = (progress: number) =>
      isMyTurn
        ? headingBetween(pointAlongWalk(from, place(spot), walk, progress), partnerFrom)
        : headingBetween(from, pointAlongWalk(partnerFrom, place(partnerSpot), walk, progress))
    const endHeading = i === eighths ? headingForEndFacing(endFacing, spot) : null
    const outBeats = endHeading === null ? 0 : beats / 2
    const lookUntil = 1 - outBeats / beats
    const look: Action[] = [face(headingToPartner(lookUntil), { beats: lookUntil * beats, direction })]
    if (endHeading !== null) look.push(face(endHeading, { beats: outBeats, aboutTurn: direction }))

    actions.push(
      ...(isMyTurn
        ? [together([walkTo(place(spot), { beats, ...walk })], look)]
        : look),
    )
    isMyTurn = !isMyTurn
  }
  return actions
}

export const houseAround = (
  direction: LeftOrRight,
  { title, ...options }: HouseOptions & { title: string },
): Promise<void> =>
  perform((dancer) => houseSwings(dancer, direction, options), { title })
