import { EndFacing, MoveTraits, Relationships, Turns } from '../../enums'
import { declareFormation, declareTraits } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER } from '../core/formationSets'
import { inParts } from '../core/parts'
import { turnByHand } from '../partner/turnByHand'

const { PARTNER, CORNER } = Relationships

/**
 * Turn your partner by the right, the next dancer on one side by the left, your partner again, the next dancer on the
 * other side, and your partner once more to finish at home. For leads, the follow on the left comes first.
 */
export const doubleQuarterChain = (): Promise<void> =>
  inParts('Double Quarter Chain', async (part) => {
    const title = ''
    await part('turnPartnerByTheRight', () =>
      turnByHand(PARTNER, Turns.RIGHT, { title, halves: 2, beats: 4, endFacing: EndFacing.CORNER }))
    await part('turnCornerByTheLeft', () =>
      turnByHand(CORNER, Turns.LEFT, { title, halves: 2, beats: 6, endFacing: EndFacing.PARTNER }))
    // An extra half turn puts you next to the dancer on the other side
    await part('turnPartnerByTheRight', () =>
      turnByHand(PARTNER, Turns.RIGHT, { title, halves: 3, beats: 8, endFacing: EndFacing.CORNER }))
    await part('turnCornerByTheLeft', () =>
      turnByHand(CORNER, Turns.LEFT, { title, halves: 2, beats: 6, endFacing: EndFacing.PARTNER }))
    await part('turnPartnerIntoPlace', () =>
      turnByHand(PARTNER, Turns.RIGHT, { title, halves: 3, beats: 8, endFacing: EndFacing.CENTER }))
  })

declareTraits([doubleQuarterChain], MoveTraits.SPINS)

declareFormation([doubleQuarterChain], ...ROOM_TO_TURN_CORNER)
