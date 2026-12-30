import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { turnByHand } from '../partner/turnByHand'
import { chain } from './chain'

// A bar to go halfway around your partner, and two for everyone you meet in between. That's 8 bars out and 8 back.
const PARTNER_BEATS = 2
const BEATS_PER_STEP = 4

/** Chain halfway around until you meet your partner, turn them, and chain back again to turn them into place */
export const returnChain = (): Promise<void> =>
  inParts('Return Chain', async (part) => {
    const title = ''
    // Past your partner and three others, to meet your partner again
    await part('chainToPartner', () => chain({
      title,
      numSteps: 4,
      firstStepBeats: PARTNER_BEATS,
      beatsPerStep: BEATS_PER_STEP,
      endFacing: EndFacing.PARTNER,
    }))
    await part('turnPartnerByTheRight', () => turnByHand(Relationships.PARTNER, Turns.RIGHT, {
      title,
      halves: 2,
      beats: 2 * PARTNER_BEATS,
      endFacing: EndFacing.CORNER,
    }))
    // Past the same three, to meet your partner in each other's places
    await part('chainBack', () => chain({
      title,
      numSteps: 3,
      beatsPerStep: BEATS_PER_STEP,
      reverse: true,
      firstHand: Turns.LEFT,
      endFacing: EndFacing.PARTNER,
    }))
    await part('turnPartnerIntoPlace', () => turnByHand(Relationships.PARTNER, Turns.RIGHT, {
      title,
      halves: 1,
      beats: PARTNER_BEATS,
      endFacing: EndFacing.CENTER,
      faceToFace: false,
    }))
  })

declareTraits([returnChain], MoveTraits.SPINS)

declareFormation([returnChain], ...PARTNERS_SIDE_BY_SIDE)
