import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { turnByHand } from '../partner/turnByHand'
import { chain } from './chain'

/**
 * After extended sides: turn the dancer now beside you by the right, chain past the next one with the left hand and
 * your partner with the right, and you're home.
 */
export const chainBackToPartner = (): Promise<void> =>
  headerManager.keepTitle('Chain Back to Partner', async () => {
    const title = ''
    await turnByHand(Relationships.PARTNER, Turns.RIGHT, { title, halves: 2, beats: 4, endFacing: EndFacing.CORNER })
    await chain({ title, numSteps: 2, beatsPerStep: 4, reverse: true, firstHand: Turns.LEFT, endFacing: EndFacing.PARTNER })
  })

declareTraits([chainBackToPartner], MoveTraits.SPINS)

declareFormation([chainBackToPartner], ...PARTNERS_SIDE_BY_SIDE)
