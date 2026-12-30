import { Formations, MoveTraits, Turns } from '../../enums'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, drift, placeInRing, placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { positionManager } from '../core/positions'
import { headingBetween } from '../core/turn'
import { turnWith } from '../partner/turnWith'
import { INNER_RADIUS } from './stackUp'
import { headingInRing } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const NUM_COUPLES = 6
const BEATS_PER_TURN = 4
const PASSING_ON_BEATS = 1
// Where the leads arrive at each follow, and where they leave her, as headings from hers. They go anticlockwise. The two
// are close together, so that it's a full turn and not much more.
const [ARRIVING_DEGREES, LEAVING_DEGREES] = [8, -8]
const MEETING_RADIUS = 185

/**
 * Partners swing each other once around by both hands. The leads pass on to the next follow on their right, with a full
 * turn for everyone on the way, until they are back with their partner. They finish on the inside with their backs to the
 * centre.
 */
export const flirtation = (): Promise<void> =>
  inParts('Flirtation', async (part) => {
    const couples = Array.from({ length: NUM_COUPLES }, (_, i) => coupleAt(i + 1))
    const { setCenter } = positionManager
    const beside = (follow: Dancer, degrees: number) =>
      placeInRing({ middle: setCenter, radius: MEETING_RADIUS }, headingInRing(follow) + degrees)

    for (let passed = 0; passed <= NUM_COUPLES; passed++) {
      const pairs = couples.map(({ lead }, i) => ({ lead, follow: couples[(i + passed) % NUM_COUPLES].follow }))
      if (passed > 0) {
        await part('leadsPassOn', () => performParts(pairs.map(({ lead, follow }): [Dancer, Action[]] => {
          const meeting = beside(follow, ARRIVING_DEGREES)
          return [lead, [
            travel([meeting], { beats: PASSING_ON_BEATS, endFacing: headingBetween(meeting, placeOf(follow)) }),
          ]]
        })))
      }
      const beats = passed > 0 ? BEATS_PER_TURN - PASSING_ON_BEATS : BEATS_PER_TURN
      await part('turnWithBothHands', () => performParts(pairs.flatMap(({ lead, follow }, i): [Dancer, Action[]][] => {
        const isLast = passed === NUM_COUPLES
        const nextFollow = pairs[(i + 1) % NUM_COUPLES].follow
        const nextLead = beside(pairs[(i + NUM_COUPLES - 1) % NUM_COUPLES].follow, LEAVING_DEGREES)
        const [leadEnd, followEnd] = [beside(follow, LEAVING_DEGREES), placeOf(follow)]
        const options = { beats, degrees: 360 }
        return [
          [lead, [turnWith(lead, follow, Turns.RIGHT, {
            ...options,
            endAt: leadEnd,
            otherEndAt: followEnd,
            endFacing: isLast ? undefined : headingBetween(leadEnd, placeOf(nextFollow)),
          })]],
          [follow, [
            turnWith(follow, lead, Turns.RIGHT, {
              ...options,
              endAt: followEnd,
              otherEndAt: leadEnd,
              endFacing: isLast ? followEnd.rotation : headingBetween(followEnd, nextLead),
            }),
          ]],
        ]
      })))
    }
    await part('leadsFinishInside', () => performParts(couples.map(({ lead, follow }): [Dancer, Action[]] => {
      const heading = headingInRing(follow)
      return [lead, [drift([placeInRing({ middle: setCenter, radius: INNER_RADIUS }, heading)], heading, BEATS_PER_TURN)]]
    })))
  })

declareTraits([flirtation], MoveTraits.SPINS, MoveTraits.LEAVES_SPOT)
declareFormation([flirtation], Formations.SIX_COUPLE_RING)
