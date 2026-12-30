import { Couples, Directions, EndFacing, Formations, MoveTraits, Relationships, Role, Turns } from '../../enums'
import { face, together, walkTo } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { SQUARE_SETS } from '../core/formationSets'
import { bulgeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters } from '../core/spots'
import { titleFor } from '../core/title'
import { headingBetween } from '../core/turn'
import { turnByHand } from '../partner/turnByHand'
import type { Group } from '../core/title'

// How far to the side of the middle the follows pass, in full-size pixels
const PASSING_DISTANCE = 51

/** The follows give right hands as they pass in the middle, into each other's places */
const followsPassInTheMiddle = (couples: Group): Promise<void> =>
  perform(
    (dancer) => {
      const { formation } = getDanceMaster().state
      const from = positionManager.get(formation, dancer.currentNamedPosition)
      const to = positionManager.get(formation, spotAfterQuarters(dancer, Directions.RIGHT, 2))
      return [
        together(
          [walkTo(to, { beats: 4, veer: Turns.LEFT, bulge: bulgeOf(PASSING_DISTANCE, from, to) })],
          [face(headingBetween(from, to), { beats: 1 })],
        ),
      ]
    },
    { title: '', whosActive: [couples, Role.FOLLOW] },
  )

/**
 * The follows of two couples pass by the right in the middle, turn the opposite lead by the left, and come back to
 * do the same with their partner.
 */
const ladiesChain = (couples: Group): Promise<void> =>
  inParts(titleFor(couples, "Ladies' Chain"), async (part) => {
    for (let i = 0; i < 2; i++) {
      await part('followsPassInTheMiddle', () => followsPassInTheMiddle(couples))
      await part('turnByTheLeft', () => turnByHand(Relationships.PARTNER, Turns.LEFT, {
        title: '',
        halves: 2,
        beats: 4,
        endFacing: EndFacing.CENTER,
        whosActive: couples,
      }))
    }
  })

export const topsLadiesChain = (): Promise<void> => ladiesChain(Couples.TOPS)
export const sidesLadiesChain = (): Promise<void> => ladiesChain(Couples.SIDES)

declareTraits([topsLadiesChain, sidesLadiesChain], MoveTraits.SPINS)

declareFormation([topsLadiesChain], ...SQUARE_SETS)
declareFormation([sidesLadiesChain], Formations.EIGHT_HAND_SQUARE)
