import { EndFacing, Relationships, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { relatedSpot, spotOf } from '../core/spots'
import { headingBetween, headingForEndFacing, oppositeTurn } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, DanceMasterInstance, EndFacingType, LeftOrRight, Position } from '../../types'

const BEATS_PER_SWING = 2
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
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  direction: LeftOrRight,
  { eighths, endFacing = EndFacing.NO_CHANGE }: HouseOptions,
): Action[] => {
  const place = (spot: Position) => positionManager.get(danceMaster.state.formation, spot)
  const nextPlace = (spot: Position) => danceMaster.getNextPositionNameOfSameRole(direction, spot)
  const beats = BEATS_PER_SWING

  let spot = spotOf(dancer)
  let partnerSpot = relatedSpot(danceMaster, dancer, Relationships.PARTNER)
  let isMyTurn = danceMaster.isLead(spot) === (direction === Turns.RIGHT)

  const actions: Action[] = []
  for (let i = 1; i <= eighths; i++) {
    if (isMyTurn) spot = nextPlace(spot)
    else partnerSpot = nextPlace(partnerSpot)

    // Keep looking at your partner, apart from any special ending
    const endHeading = i === eighths ? headingForEndFacing(danceMaster, endFacing, spot) : null
    const look = face(endHeading ?? headingBetween(place(spot), place(partnerSpot)), { beats, direction })

    actions.push(
      isMyTurn
        ? together([walkTo(place(spot), { beats, veer: oppositeTurn(direction), bulge: BULGE })], [look])
        : look,
    )
    isMyTurn = !isMyTurn
  }
  return actions
}

export const houseAround = (
  danceMaster: DanceMasterInstance,
  direction: LeftOrRight,
  { title, ...options }: HouseOptions & { title: string },
): Promise<void> =>
  perform(danceMaster, (dancer) => houseSwings(danceMaster, dancer, direction, options), { title })
