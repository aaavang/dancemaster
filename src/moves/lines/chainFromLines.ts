import { Formations, MoveTraits } from '../../enums'
import { chainInRing } from '../chain/chainInRing'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, placeInRing, placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const [FORMING_BEATS, CHAIN_BEATS, RETURNING_BEATS] = [2.5, 11, 2.5]
const RADIUS = 145

/** Three couples go from their lines into a ring, chain all the way around and go back to their lines */
export const chainFromLines = (): Promise<void> => {
  // The first couple are on the right as seen on screen. The others follow anticlockwise.
  const dance = (dancer: Dancer, coupleHeading: number, isLead: boolean): [Dancer, Action[]] => {
    // Leads go anticlockwise
    const direction = isLead ? -1 : 1
    const start = coupleHeading - direction * 30
    const ring = { middle: positionManager.setCenter, radius: RADIUS }
    const home = placeOf(dancer)
    return [dancer, [
      travel([placeInRing(ring, start)], { beats: FORMING_BEATS, endFacing: start + direction * 90 }),
      chainInRing(ring, { start, goesClockwise: !isLead, numDancers: 6, beats: CHAIN_BEATS }),
      travel([home], { beats: RETURNING_BEATS, endFacing: home.rotation }),
    ]]
  }
  return performParts([270, 150, 30].flatMap((heading, i) => {
    const { lead, follow } = coupleAt(i + 1)
    return [dance(lead, heading, true), dance(follow, heading, false)]
  }), { title: 'Full Chain' })
}

declareTraits([chainFromLines], MoveTraits.SPINS)
declareFormation([chainFromLines], Formations.THREE_COUPLE_LINES)
