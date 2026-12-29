import { EndFacing, Formations, Turns } from '../../enums'
import { face, together, travel, turn } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'

// How far apart the couples stay when they meet, from the middle of the set in full-size pixels
const MEETING_DISTANCE = 70

/** Two couples advance hand in hand, turn towards their partner, lead back to their places and face each other */
export const advanceAndTurnBack = (): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const spot = spotOf(dancer)
      const isLead = danceMaster.isLead(spot)
      const home = positionManager.get(danceMaster.state.formation, spot)
      const meeting = pointSeenFrom(spot, { ahead: -MEETING_DISTANCE, right: isLead ? -75 : 75 })
      return [
        together([travel([meeting], { beats: 2.5, keepFacing: true })], [face(home.rotation, { beats: 1 })]),
        turn(isLead ? Turns.RIGHT : Turns.LEFT, 180, { beats: 1.5 }),
        travel([home], { beats: 3, keepFacing: true }),
        face(EndFacing.PARTNER, { beats: 1 }),
      ]
    },
    { title: 'Advance and Turn Back' },
  )

declareFormation([advanceAndTurnBack], Formations.TWO_FACING_TWO)
