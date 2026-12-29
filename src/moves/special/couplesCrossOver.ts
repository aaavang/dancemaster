import { Couples, Formations, Turns } from '../../enums'
import { orbit, together, turn, walkTo } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAcross, spotOf } from '../core/spots'
import { forwardOffset } from '../core/turn'
import type { Point, WhosActive } from '../../types'

// Measured from the middle of the set in full-size pixels, as seen by couples walking across it. They walk closer
// together than they stand at home, and keep to their right so the other couple can get past.
const TURNING_DISTANCE = 125
const INSIDE_DANCER = { sideways: 35, bulge: 0.16 }
const OUTSIDE_DANCER = { sideways: 118, bulge: 0.06 }
const TURNING_POINT = { sideways: 45, ahead: 160 }

/**
 * Two couples change places, partners side by side and leads passing left shoulders. Then each couple turns
 * together to face back in, the inside dancer nearly on the spot and their partner around them.
 */
const couplesCrossOver = (whosActive: WhosActive, title: string): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const { formation } = danceMaster.state
      const { rotation } = positionManager.get(formation, spotOf(dancer))
      const end = positionManager.get(formation, spotAcross(dancer))

      /** A point past the middle of the set and to the right, as seen from where this dancer starts */
      const beyondCenter = (aheadBy: number, sideways: number): Point => {
        const { setCenter, scaleFactor } = positionManager
        const ahead = forwardOffset(rotation, aheadBy * scaleFactor)
        const right = forwardOffset(rotation + 90, sideways * scaleFactor)
        return { x: setCenter.x + ahead.x + right.x, y: setCenter.y + ahead.y + right.y }
      }

      const isInside = danceMaster.isLead(spotOf(dancer))
      const { sideways, bulge } = isInside ? INSIDE_DANCER : OUTSIDE_DANCER
      const beats = 1.5
      return [
        walkTo(beyondCenter(TURNING_DISTANCE, sideways), { beats: 2.5, veer: Turns.RIGHT, bulge }),
        isInside
          ? together([walkTo(end, { beats })], [turn(Turns.LEFT, 180, { beats })])
          : orbit(beyondCenter(TURNING_POINT.ahead, TURNING_POINT.sideways), Turns.LEFT, 180, {
              beats,
              endAt: end,
              endFacing: end.rotation,
            }),
      ]
    },
    { title, whosActive },
  )

export const topCouplesCrossOver = (): Promise<void> => couplesCrossOver(Couples.TOPS, 'Tops Cross Over')
export const sideCouplesCrossOver = (): Promise<void> => couplesCrossOver(Couples.SIDES, 'Sides Cross Over')

declareFormation([topCouplesCrossOver], ...SQUARE_SETS)
declareFormation([sideCouplesCrossOver], Formations.EIGHT_HAND_SQUARE)
