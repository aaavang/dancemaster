import { EndFacing, MoveTraits, Relationships, Role, Turns } from '../../enums'
import { declareFormation, declareTraits, defineMove } from '../core/defineMove'
import { ROOM_TO_TURN_CORNER } from '../core/formationSets'
import { inParts } from '../core/parts'
import { simultaneously } from '../core/sequence'
import { turnByHand } from '../partner/turnByHand'
import { risingStep } from '../theatrical/risingStep'

const { PARTNER, CORNER } = Relationships

const intoRing = (name: string, whosActive: typeof Role.LEAD | typeof Role.FOLLOW, endFacing: 'CENTER' | 'AWAY_FROM_CENTER') =>
  defineMove(name, () => turnByHand(PARTNER, Turns.RIGHT, { title: '', halves: 1, beats: 4, endFacing, whosActive }))

/** Everyone in one ring, with the leads facing out and the follows facing in */
const turnIntoRing = simultaneously(
  'Set All Round',
  intoRing('leadsTurnToFaceOut', Role.LEAD, EndFacing.AWAY_FROM_CENTER),
  intoRing('followsTurnToFaceIn', Role.FOLLOW, EndFacing.CENTER),
)

/**
 * Turn your partner halfway into a ring with the leads facing out, dance the rising step, turn the dancer on your other
 * side, and turn your partner back into place.
 */
export const setAllRound = (): Promise<void> =>
  inParts('Set All Round', async (part) => {
    const title = ''
    await part('turnIntoRing', turnIntoRing)
    await part(risingStep)
    await part('turnCornerByTheLeft', () =>
      turnByHand(CORNER, Turns.LEFT, { title, halves: 2, beats: 4, endFacing: EndFacing.PARTNER }))
    await part('turnPartnerIntoPlace', () =>
      turnByHand(PARTNER, Turns.RIGHT, { title, halves: 1, beats: 4, endFacing: EndFacing.CENTER }))
  })

declareTraits([setAllRound], MoveTraits.SPINS)

declareFormation([setAllRound], ...ROOM_TO_TURN_CORNER)
