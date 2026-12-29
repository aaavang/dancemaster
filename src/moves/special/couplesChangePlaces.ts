import { Directions, Formations, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters } from '../core/spots'
import type { Direction } from '../../types'

// Enough for the couples to clear each other. Partners on the inside would get too close if they curved more.
const BEHIND_BULGE = 0.24
const IN_FRONT_BULGE = 0.12

/**
 * Hand in hand, the top couples sidestep one way into the next couple's places and the sides the other way into theirs.
 * Whoever goes to their right passes behind, and whoever goes to their left passes in front. It goes by who the tops
 * are, not where they stand, so doing it four times takes everyone around the set.
 */
const couplesChangePlaces = (topsGo: Direction, title: string): Promise<void> =>
  perform(
    (dancer) => {
      const isTop = dancer.role.includes('-top-')
      const direction = isTop === (topsGo === Directions.RIGHT) ? Directions.RIGHT : Directions.LEFT
      const end = positionManager.get(getDanceMaster().state.formation, spotAfterQuarters(dancer, direction, 1))
      const bulge = direction === Directions.RIGHT ? BEHIND_BULGE : IN_FRONT_BULGE
      // To your right, outside is on the right as you go. To your left, that's where the inside is.
      return [together([walkTo(end, { beats: 4, veer: Turns.RIGHT, bulge })], [face(end.rotation, { beats: 4 })])]
    },
    { title },
  )

export const couplesChangePlacesTopsRight = (): Promise<void> =>
  couplesChangePlaces(Directions.RIGHT, 'Couples Change Places, Tops to the Right')
export const couplesChangePlacesTopsLeft = (): Promise<void> =>
  couplesChangePlaces(Directions.LEFT, 'Couples Change Places, Tops to the Left')

declareFormation([couplesChangePlacesTopsRight, couplesChangePlacesTopsLeft], Formations.EIGHT_HAND_SQUARE)
