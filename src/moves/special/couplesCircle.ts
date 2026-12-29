import { Couples, Formations } from '../../enums'
import { travel } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'
import { makeRoom } from '../house/makeRoom'

// In full-size pixels: how far from the middle of the set couples pass each other, and how far from the middle of the
// couple each partner is by then
const PASSING_DISTANCE = 95
const BESIDE_PARTNER = 42
const HOME_DISTANCE = 200
const HOME_BESIDE_PARTNER = 75
const NUM_POINTS = 12
const NUM_BEATS = 8

/** Side by side, two couples circle clockwise around each other back to back, without turning */
const couplesCircle = (couples: typeof Couples.TOPS | typeof Couples.SIDES, title: string): Promise<void> =>
  perform(
    (dancer) => {
      if (!isActive(dancer, couples)) return makeRoom(NUM_BEATS)
      const spot = spotOf(dancer)
      const side = getDanceMaster().isLead(spot) ? -1 : 1
      const points = []
      for (let i = 1; i < NUM_POINTS; i++) {
        const angle = (2 * Math.PI * i) / NUM_POINTS
        const closeness = Math.sin(angle / 2)
        const besidePartner = HOME_BESIDE_PARTNER + (BESIDE_PARTNER - HOME_BESIDE_PARTNER) * closeness
        points.push(pointSeenFrom(spot, {
          ahead: -HOME_DISTANCE * Math.cos(angle),
          // Clockwise is to your left, seen from your own place
          right: -PASSING_DISTANCE * Math.sin(angle) + side * besidePartner,
        }))
      }
      const home = positionManager.get(getDanceMaster().state.formation, spot)
      return [travel([...points, home], { beats: NUM_BEATS, keepFacing: true, sameTimeEach: true })]
    },
    { title },
  )

export const topsCircleBackToBack = (): Promise<void> => couplesCircle(Couples.TOPS, 'Tops Circle Back to Back')
export const sidesCircleBackToBack = (): Promise<void> => couplesCircle(Couples.SIDES, 'Sides Circle Back to Back')

declareFormation([topsCircleBackToBack], ...SQUARE_SETS)
declareFormation([sidesCircleBackToBack], Formations.EIGHT_HAND_SQUARE)
