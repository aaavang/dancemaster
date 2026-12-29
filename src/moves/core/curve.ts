import { headingBetween, shortestTurn } from './turn'
import { Turns } from '../../enums'
import type { Point } from '../../types'

const SAMPLES_PER_LEG = 16

/** One coordinate of a Catmull-Rom curve, which goes through all of its points */
const curveAt = (before: number, from: number, to: number, after: number, progress: number): number =>
  0.5 * (
    2 * from +
    (to - before) * progress +
    (2 * before - 5 * from + 4 * to - after) * progress ** 2 +
    (3 * from - before - 3 * to + after) * progress ** 3
  )

/**
 * A smooth curve through some points: where you are after part (0 to 1) of the way. You go at a steady speed, or with
 * `sameTimeEach` take the same time from each point to the next.
 */
export function curveThrough(points: Point[], { sameTimeEach = false } = {}): (progress: number) => Point {
  const samples: Point[] = [points[0]]
  for (let i = 0; i < points.length - 1; i++) {
    const [from, to] = [points[i], points[i + 1]]
    const before = points[i - 1] ?? { x: 2 * from.x - to.x, y: 2 * from.y - to.y }
    const after = points[i + 2] ?? { x: 2 * to.x - from.x, y: 2 * to.y - from.y }
    for (let j = 1; j <= SAMPLES_PER_LEG; j++) {
      const progress = j / SAMPLES_PER_LEG
      samples.push({
        x: curveAt(before.x, from.x, to.x, after.x, progress),
        y: curveAt(before.y, from.y, to.y, after.y, progress),
      })
    }
  }

  const distances = [0]
  for (let i = 1; i < samples.length; i++) {
    const length = Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y)
    distances.push(distances[i - 1] + (sameTimeEach ? 1 : length))
  }
  const total = distances[distances.length - 1]

  return (progress) => {
    const distance = total * Math.min(1, Math.max(0, progress))
    const next = Math.max(1, distances.findIndex((d) => d >= distance - 1e-6))
    const legLength = distances[next] - distances[next - 1]
    const part = legLength > 0 ? (distance - distances[next - 1]) / legLength : 1
    const [from, to] = [samples[next - 1], samples[next]]
    return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }
  }
}

/** Turn a list of headings into one that never jumps by a whole turn */
export function unwrapHeadings(headings: number[], near: number): number[] {
  let previous = near
  return headings.map((heading) => {
    const { turn, degrees } = shortestTurn(previous, heading)
    previous += turn === Turns.RIGHT ? degrees : -degrees
    return previous
  })
}

/** The way someone walks at evenly spaced moments along a curve */
export function headingsAlong(pointAt: (progress: number) => Point, moments: number): number[] {
  const headings: number[] = []
  for (let i = 0; i <= moments; i++) {
    const [from, to] = [pointAt((i - 0.5) / moments), pointAt((i + 0.5) / moments)]
    headings.push(headingBetween(from, to))
  }
  return headings
}
