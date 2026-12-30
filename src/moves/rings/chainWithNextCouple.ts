import { Formations, MoveTraits } from '../../enums'
import { chainInRing } from '../chain/chainInRing'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, drift, evenRing, joinRing, placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { makeRoom } from '../house/makeRoom'
import { middleOf } from './couplesInRing'
import { twoCouplesSwingAround } from './twoCouplesSwingAround'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const RADIUS = 92
const [JOINING_BEATS, CHAIN_BEATS, RETURNING_BEATS] = [1.5, 13, 1.5]

/**
 * Two couples chain once around in a ring of four, with the leads going clockwise, starting with the right hand to the
 * other follow. Then they swing around each other.
 */
const chainWithNextCouple = (a: number, b: number): Promise<void> =>
  inParts('Right and Left Chain', async (part) => {
    const couples = [coupleAt(a), coupleAt(b)]
    const [middleA, middleB] = couples.map(middleOf)
    const ring = { middle: { x: (middleA.x + middleB.x) / 2, y: (middleA.y + middleB.y) / 2 }, radius: RADIUS }
    const headings = evenRing(couples.flatMap(({ lead, follow }) => [lead, follow]), ring.middle)
    await part('chainInRingOfFour', () => performParts([...headings].map(([dancer, start]): [Dancer, Action[]] => {
      const isLead = couples.some(({ lead }) => lead === dancer)
      const home = placeOf(dancer)
      return [dancer, [
        joinRing(ring, start, { beats: JOINING_BEATS }),
        chainInRing(ring, { start, goesClockwise: isLead, numDancers: 4, beats: CHAIN_BEATS }),
        drift([home], home.rotation, RETURNING_BEATS),
      ]]
    })))
    await part('swingAroundEachOther', () =>
      performParts(twoCouplesSwingAround(couples[0], couples[1]), { others: () => makeRoom(16) }))
  })

export const firstAndSecondCoupleChain = (): Promise<void> => chainWithNextCouple(1, 2)
export const secondAndThirdCoupleChain = (): Promise<void> => chainWithNextCouple(2, 3)
export const thirdAndFirstCoupleChain = (): Promise<void> => chainWithNextCouple(3, 1)

const chains = [firstAndSecondCoupleChain, secondAndThirdCoupleChain, thirdAndFirstCoupleChain]
declareTraits(chains, MoveTraits.SPINS)
declareFormation(chains, Formations.THREE_COUPLE_RING)
