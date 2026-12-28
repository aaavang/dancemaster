import { describe, it, expect } from 'vitest'
import { forwardOffset, headingBetween, planTurn, shortestTurn } from '../../src/moves/core/turn'
import { Turns } from '../../src/enums'

describe('planTurn', () => {
  it('turns right by adding and left by subtracting', () => {
    expect(planTurn(10, { turn: Turns.RIGHT, degrees: 90, beats: 1 }).to).toBe(100)
    expect(planTurn(10, { turn: Turns.LEFT, degrees: 90, beats: 1 }).to).toBe(-80)
  })

  it('goes the requested way round to a heading, wherever the arrow has wound up', () => {
    for (const from of [-630, -270, 90, 450, 1170]) {
      expect(planTurn(from, { to: 0, turn: Turns.RIGHT, beats: 1 })).toMatchObject({ to: from + 270, degrees: 270 })
      expect(planTurn(from, { to: 0, turn: Turns.LEFT, beats: 1 })).toMatchObject({ to: from - 90, degrees: 90 })
    }
  })

  it.each(Object.values(Turns))('does not spin when already facing the heading (%s)', (turn) => {
    for (const from of [-360, -90, 0, 90, 270, 360, 720]) {
      expect(planTurn(from, { to: from + 360, turn, beats: 1 }).degrees).toBeCloseTo(0)
      expect(planTurn(from, { to: from + 1e-9, turn, beats: 1 }).degrees).toBeCloseTo(0)
      expect(planTurn(from, { to: from - 1e-9, turn, beats: 1 }).degrees).toBeCloseTo(0)
    }
  })

  it('never takes more than half a turn when asked for the shortest, and lands on the heading', () => {
    for (let from = -720; from <= 720; from += 15) {
      for (let to = 0; to < 360; to += 15) {
        const plan = planTurn(from, { to, turn: Turns.SHORTEST, beats: 1 })
        expect(plan.degrees).toBeLessThanOrEqual(180)
        expect(Math.cos(((plan.to - to) * Math.PI) / 180)).toBeCloseTo(1)
      }
    }
  })

  it('goes the other way, and says so, when a turn is over maxDegrees', () => {
    const plan = planTurn(0, { to: 315, turn: Turns.RIGHT, maxDegrees: 270, beats: 1 })
    expect(plan).toMatchObject({ direction: Turns.LEFT, degrees: 45, reversed: true })
  })
})

describe('shortestTurn', () => {
  it('uses aboutTurn to pick a side for exact about-turns, despite rounding errors', () => {
    for (const to of [180, 180 + 1e-9, 180 - 1e-9]) {
      expect(shortestTurn(0, to).turn).toBe(Turns.RIGHT)
      expect(shortestTurn(0, to, Turns.LEFT).turn).toBe(Turns.LEFT)
    }
  })
})

describe('headings', () => {
  it.each([
    [0, { x: 0, y: 1 }],
    [90, { x: -1, y: 0 }],
    [180, { x: 0, y: -1 }],
    [270, { x: 1, y: 0 }],
  ])('%i degrees points the right way', (heading, point) => {
    expect(headingBetween({ x: 0, y: 0 }, point)).toBeCloseTo(heading)
    const ahead = forwardOffset(heading, 1)
    expect(ahead.x).toBeCloseTo(point.x)
    expect(ahead.y).toBeCloseTo(point.y)
  })
})
