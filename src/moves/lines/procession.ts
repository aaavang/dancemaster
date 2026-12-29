import { travel, wait } from '../core/actions'
import { floorPoint } from '../core/floor'
import type { Action } from '../core/actions'
import type { Point } from '../../types'

const PIXELS_BETWEEN_POINTS = 45

/** A way across the floor in full-size pixels from the middle of the set, for several dancers to follow one another */
export interface Trail {
  length: number
  at: (distance: number) => Point
}

/** Straight lines with right angles between them, and the corners rounded off */
export const trailThrough = (corners: Point[], cornerRadius: number): Trail => {
  const pieces: { length: number; at: (distance: number) => Point }[] = []
  const addLine = (from: Point, to: Point) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    if (length === 0) return
    pieces.push({
      length,
      at: (d) => ({ x: from.x + ((to.x - from.x) * d) / length, y: from.y + ((to.y - from.y) * d) / length }),
    })
  }
  let from = corners[0]
  for (let i = 1; i < corners.length - 1; i++) {
    const [before, corner, after] = [corners[i - 1], corners[i], corners[i + 1]]
    const toward = (other: Point): Point => {
      const length = Math.hypot(other.x - corner.x, other.y - corner.y)
      const part = Math.min(cornerRadius, length / 2) / length
      return { x: corner.x + (other.x - corner.x) * part, y: corner.y + (other.y - corner.y) * part }
    }
    const [start, end] = [toward(before), toward(after)]
    addLine(from, start)
    // A quarter circle
    const pivot = { x: start.x + end.x - corner.x, y: start.y + end.y - corner.y }
    const length = (Math.hypot(start.x - pivot.x, start.y - pivot.y) * Math.PI) / 2
    pieces.push({
      length,
      at: (d) => {
        const angle = ((d / length) * Math.PI) / 2
        const around = (middle: number, a: number, b: number) =>
          middle + (a - middle) * Math.cos(angle) + (b - middle) * Math.sin(angle)
        return { x: around(pivot.x, start.x, end.x), y: around(pivot.y, start.y, end.y) }
      },
    })
    from = end
  }
  addLine(from, corners[corners.length - 1])

  const length = pieces.reduce((sum, piece) => sum + piece.length, 0)
  return {
    length,
    at: (distance) => {
      let left = Math.min(length, Math.max(0, distance))
      for (const piece of pieces) {
        if (left <= piece.length) return piece.at(left)
        left -= piece.length
      }
      return corners[corners.length - 1]
    },
  }
}

interface FollowOptions {
  /** How far along the trail to start and finish */
  from: number
  to: number
  beats: number
  endFacing?: number
}

/** Dance along part of a trail at a steady speed. Everyone who covers the same distance in the same time stays in line. */
export const followTrail = (trail: Trail, { from, to, beats, endFacing }: FollowOptions): Action => {
  if (to - from < 1) return wait(beats)
  const numPoints = Math.max(2, Math.round((to - from) / PIXELS_BETWEEN_POINTS))
  const points = Array.from({ length: numPoints }, (_, i) => {
    const { x, y } = trail.at(from + ((to - from) * (i + 1)) / numPoints)
    return floorPoint(x, y)
  })
  return travel(points, { beats, endFacing })
}
