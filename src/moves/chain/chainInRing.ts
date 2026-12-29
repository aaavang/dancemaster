import { travel } from '../core/actions'
import { placeInRing } from '../core/floor'
import type { Action } from '../core/actions'
import type { Ring } from '../core/floor'

// How far to the side dancers pass each other, in full-size pixels
const PASSING_DISTANCE = 40
const DEGREES_BETWEEN_POINTS = 15

interface ChainInRingOptions {
  /** This dancer's heading from the middle of the ring at the start */
  start: number
  goesClockwise: boolean
  /** How many dancers are in the ring, evenly spaced, with every other one going the other way */
  numDancers: number
  beats: number
}

/** Once around a ring, giving right and left hands in turn to everyone who comes the other way */
export const chainInRing = (
  { middle, radius }: Ring,
  { start, goesClockwise, numDancers, beats }: ChainInRingOptions,
): Action => {
  const direction = goesClockwise ? 1 : -1
  const at = (degrees: number) => {
    // Going clockwise, whoever has your right hand first is on the inside
    const outward = direction * Math.sin(((numDancers / 2) * degrees * Math.PI) / 180)
    return placeInRing({ middle, radius: radius + outward * PASSING_DISTANCE }, start + direction * degrees)
  }
  const points = Array.from({ length: 360 / DEGREES_BETWEEN_POINTS }, (_, i) => at((i + 1) * DEGREES_BETWEEN_POINTS))
  return travel(points, { beats, sameTimeEach: true })
}
