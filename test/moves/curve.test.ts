import { describe, expect, it } from 'vitest'
import { curveThrough, headingsAlong, unwrapHeadings } from '../../src/moves/core/curve'

const start = { x: 0, y: 0 }

describe('curveThrough', () => {
  it('goes through every point, in the same time each if you ask', () => {
    const points = [start, { x: 100, y: 0 }, { x: 100, y: 300 }]
    const pointAt = curveThrough(points, { sameTimeEach: true })
    points.forEach(({ x, y }, i) => {
      expect(pointAt(i / 2).x).toBeCloseTo(x)
      expect(pointAt(i / 2).y).toBeCloseTo(y)
    })
  })

  it('keeps a steady speed even when the points are unevenly spaced', () => {
    const pointAt = curveThrough([start, { x: 80, y: 0 }, { x: 260, y: 0 }, { x: 400, y: 0 }])
    const distances = [0, 1, 2, 3].map((i) => pointAt((i + 1) / 4).x - pointAt(i / 4).x)
    for (const distance of distances) expect(distance).toBeCloseTo(100, 0)
  })

  it('looks the way it goes', () => {
    // Down, and then to the right
    const headings = headingsAlong(curveThrough([start, { x: 0, y: 100 }]), 4)
    expect(headings).toEqual([0, 0, 0, 0, 0])
    expect(headingsAlong(curveThrough([start, { x: 100, y: 0 }]), 2)).toEqual([270, 270, 270])
  })
})

it('unwrapHeadings never jumps by a whole turn', () => {
  expect(unwrapHeadings([350, 10, 30], 340)).toEqual([350, 370, 390])
  expect(unwrapHeadings([10, 350, 300], 20)).toEqual([10, -10, -60])
})
