import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { relatedSpot, spotOf } from '../core/spots'
import { headingForEndFacing } from '../core/turn'
import { houseSwings } from './houseAround'

const SLIDE_BEATS = 2

/** Most of an around the house, then slide into your partner's starting place, facing out to the next couple */
export const aroundTheHouseToProgress = (): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const target = relatedSpot(dancer, Relationships.PARTNER)
      const facingOut = headingForEndFacing(EndFacing.AWAY_FROM_CENTER, target)!
      // Leads face out by the end of their last swing, so they slide without turning
      const endFacing = danceMaster.isLead(spotOf(dancer)) ? EndFacing.AWAY_FROM_CENTER : EndFacing.NO_CHANGE
      return [
        ...houseSwings(dancer, Turns.RIGHT, { eighths: 7, endFacing }),
        together(
          [walkTo(positionManager.get(danceMaster.state.formation, target), { beats: SLIDE_BEATS })],
          [face(facingOut, { beats: SLIDE_BEATS })],
        ),
      ]
    },
    { title: 'Dance Around', endsOn: (dancer) => relatedSpot(dancer, Relationships.PARTNER) },
  )

declareTraits([aroundTheHouseToProgress], MoveTraits.SPINS)

declareFormation([aroundTheHouseToProgress], ...SQUARE_SETS)
