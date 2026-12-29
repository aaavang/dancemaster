import { Formations, MoveTraits } from '../../enums'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, placeInRing, placeOf } from '../core/floor'
import { positionManager } from '../core/positions'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const [FORMING_BEATS, CHAIN_BEATS, RETURNING_BEATS] = [2.5, 11, 2.5]
const RADIUS = 145
// How far to the side dancers pass each other, in full-size pixels
const PASSING_DISTANCE = 40
const DEGREES_BETWEEN_POINTS = 15

/** Three couples go from their lines into a ring, chain all the way around and go back to their lines */
export const chainFromLines = (): Promise<void> => {
  // The first couple are on the right as seen on screen. The others follow anticlockwise.
  const dance = (dancer: Dancer, coupleHeading: number, isLead: boolean): [Dancer, Action[]] => {
    // Leads go anticlockwise, starting with their partner's right hand, so they pass inside first
    const direction = isLead ? -1 : 1
    const start = coupleHeading - direction * 30
    const at = (degrees: number) => {
      const outward = direction * Math.sin((3 * degrees * Math.PI) / 180)
      const radius = RADIUS + outward * PASSING_DISTANCE
      return placeInRing({ middle: positionManager.setCenter, radius }, start + direction * degrees)
    }
    const points = Array.from({ length: 360 / DEGREES_BETWEEN_POINTS }, (_, i) => at((i + 1) * DEGREES_BETWEEN_POINTS))
    const home = placeOf(dancer)
    return [dancer, [
      travel([at(0)], { beats: FORMING_BEATS, endFacing: start + direction * 90 }),
      travel(points, { beats: CHAIN_BEATS, sameTimeEach: true }),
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
