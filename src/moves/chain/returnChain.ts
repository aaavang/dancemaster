import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { turnByHand } from '../partner/turnByHand'
import { fastTurnPartnerOnceByTheRight } from '../partner/turnOnce'
import { chain } from './chain'

/** Chain halfway around until you meet your partner, turn them, and chain back again to turn them at home */
export const returnChain = (): Promise<void> =>
  headerManager.keepTitle('Return Chain', async () => {
    const title = ''
    await chain({ title, numSteps: 4, beatsPerStep: 4, endFacing: EndFacing.PARTNER })
    await turnByHand(Relationships.PARTNER, Turns.RIGHT, { title, halves: 2, beats: 4, endFacing: EndFacing.CORNER })
    await chain({ title, numSteps: 4, reverse: true, firstHand: Turns.LEFT, endFacing: EndFacing.PARTNER })
    await fastTurnPartnerOnceByTheRight()
  })

declareTraits([returnChain], MoveTraits.SPINS)

declareFormation([returnChain], ...PARTNERS_SIDE_BY_SIDE)
