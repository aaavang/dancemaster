import { Couples, Directions, EndFacing, MoveTraits, Relationships, Role, Turns } from '../../enums'
import { headerManager } from '../../header'
import { face, together, walkTo } from '../core/actions'
import { declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { spotAfterQuarters } from '../core/spots'
import { headingBetween } from '../core/turn'
import { turnByHand } from '../partner/turnByHand'
import type { CouplesName } from '../../types'

/** The follows give right hands as they pass in the middle, into each other's places */
const followsPassInTheMiddle = (couples: CouplesName): Promise<void> =>
  perform(
    (dancer) => {
      const { formation } = getDanceMaster().state
      const from = positionManager.get(formation, dancer.currentNamedPosition)
      const to = positionManager.get(formation, spotAfterQuarters(dancer, Directions.RIGHT, 2))
      return [
        together(
          [walkTo(to, { beats: 4, veer: Turns.LEFT, bulge: 0.12 })],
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
const ladiesChain = (couples: CouplesName, title: string): Promise<void> =>
  headerManager.keepTitle(title, async () => {
    for (let i = 0; i < 2; i++) {
      await followsPassInTheMiddle(couples)
      await turnByHand(Relationships.PARTNER, Turns.LEFT, {
        title: '',
        halves: 2,
        beats: 4,
        endFacing: EndFacing.CENTER,
        whosActive: couples,
      })
    }
  })

export const topsLadiesChain = (): Promise<void> => ladiesChain(Couples.TOPS, "Tops Ladies' Chain")
export const sidesLadiesChain = (): Promise<void> => ladiesChain(Couples.SIDES, "Sides Ladies' Chain")

declareTraits([topsLadiesChain, sidesLadiesChain], MoveTraits.SPINS)
