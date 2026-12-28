import { describe, it, expect } from 'vitest'
import { play, setUpDance } from '../helpers/danceFloor'
import { EndFacing, Formations, Pivots, Positions, StepDirections, Turns } from '../../src/enums'
import * as M from '../../src/moves'
import type { Action, Surroundings } from '../../src/moves'

const { FORWARD, BACK, LEFT, RIGHT } = StepDirections
const around: Surroundings = { scale: 1, headingOf: () => 90, pivotPoint: () => ({ x: 0, y: 0 }) }
const endOf = (rotation: number, actions: Action[], start = { x: 0, y: 0 }) =>
  M.planActions({ ...start, rotation }, actions, around).end

describe('planActions', () => {
  it.each([
    [0, FORWARD, 0, 10], [0, BACK, 0, -10], [0, LEFT, 10, 0], [0, RIGHT, -10, 0],
    [90, FORWARD, -10, 0], [90, RIGHT, 0, -10],
    [180, FORWARD, 0, -10], [180, LEFT, -10, 0],
    [270, FORWARD, 10, 0], [270, RIGHT, 0, 10],
  ])('facing %i, stepping %s moves by (%i, %i)', (rotation, direction, x, y) => {
    const end = endOf(rotation, [M.step(direction, 10, { beats: 1 })])
    expect(end.x).toBeCloseTo(x)
    expect(end.y).toBeCloseTo(y)
    expect(end.rotation).toBe(rotation)
  })

  it('steps relative to the way a dancer faces after turning', () => {
    const end = endOf(0, [M.turn(Turns.RIGHT, 90, { beats: 1 }), M.step(FORWARD, 10, { beats: 1 })])
    expect(end.x).toBeCloseTo(-10)
    expect(end.y).toBeCloseTo(0)
  })

  it('orbits on a constant radius, turning by the same amount', () => {
    const plan = M.planActions({ x: 0, y: -100, rotation: 0 }, [
      M.orbit(Pivots.SET_CENTER, Turns.RIGHT, 90, { beats: 4 }),
    ], around)
    for (const { x, y } of plan.path) expect(Math.hypot(x, y)).toBeCloseTo(100)
    expect(plan.end.x).toBeCloseTo(100)
    expect(plan.end.y).toBeCloseTo(0)
    expect(plan.end.rotation).toBe(90)
    expect(plan.path.at(-1)!.startBeat + plan.path.at(-1)!.beats).toBeCloseTo(4)
  })

  it('runs actions together from the same beat, then carries on after the longest', () => {
    const plan = M.planActions({ x: 0, y: 0, rotation: 0 }, [
      M.step(LEFT, 10, { beats: 1 }),
      M.together([M.step(FORWARD, 10, { beats: 4 })], [M.face(EndFacing.PARTNER, { beats: 2 })]),
      M.step(FORWARD, 10, { beats: 1 }),
    ], around)
    expect(plan.path.map((p) => p.startBeat)).toEqual([0, 1, 5])
    expect(plan.turns).toMatchObject([{ startBeat: 1, beats: 2, degrees: 90, turn: Turns.RIGHT }])
    expect(plan.end.x).toBeCloseTo(0)
    expect(plan.beats).toBe(6)
  })

  it('refuses two movements at once', () => {
    const go = [M.step(FORWARD, 10, { beats: 1 })]
    expect(() => endOf(0, [M.together(go, go)])).toThrow()
  })

  it('drifts to the end point while orbiting', () => {
    const end = endOf(0, [
      M.orbit(Pivots.SET_CENTER, Turns.RIGHT, 90, { beats: 4, endAt: { x: 50, y: 10 } }),
    ], { x: 0, y: -100 })
    expect(end.x).toBeCloseTo(50)
    expect(end.y).toBeCloseTo(10)
  })

  it.each([
    ['adds to the orbit', 270, Turns.RIGHT, 270],
    ['takes from the orbit', 90, Turns.RIGHT, 90],
    ['cancels the orbit instead of doubling it', 0, Turns.RIGHT, 0],
  ])('finishing on a heading %s', (_, endFacing, direction, degrees) => {
    const plan = M.planActions({ x: 0, y: -100, rotation: 0 }, [
      M.orbit(Pivots.SET_CENTER, direction, 180, { beats: 2, endFacing }),
    ], around)
    expect(plan.turns.reduce((total, t) => total + t.degrees, 0)).toBeCloseTo(degrees)
    expect(M.normalizeHeading(plan.end.rotation)).toBeCloseTo(endFacing)
  })

  it('can carry the pivot around something else', () => {
    // The pivot starts at (0, -100) and is carried a quarter of the way around (0, 0)
    const pivotPoint: Surroundings['pivotPoint'] = (pivot) =>
      pivot === Pivots.PARTNER ? { x: 0, y: -100 } : { x: 0, y: 0 }
    const { end } = M.planActions({ x: 20, y: -100, rotation: 90 }, [
      M.orbit(Pivots.PARTNER, Turns.RIGHT, 180, {
        beats: 4,
        carried: { pivot: Pivots.SET_CENTER, turn: Turns.RIGHT, degrees: 90 },
      }),
    ], { ...around, pivotPoint })
    expect(end.x).toBeCloseTo(80)
    expect(end.y).toBeCloseTo(0)
    expect(end.rotation).toBe(270)
  })

  it('can orbit a point', () => {
    const end = endOf(270, [M.orbit({ x: 100, y: 0 }, Turns.RIGHT, 90, { beats: 2 })])
    expect(end.x).toBeCloseTo(100)
    expect(end.y).toBeCloseTo(-100)
  })

  it('can turn the long way to face something', () => {
    const plan = M.planActions({ x: 0, y: 0, rotation: 0 }, [
      M.face(EndFacing.PARTNER, { beats: 1, direction: Turns.LEFT }),
    ], around)
    expect(plan.turns).toMatchObject([{ turn: Turns.LEFT, degrees: 270 }])
  })

  it.each([[undefined, 0], [Turns.LEFT, -20], [Turns.RIGHT, 20]])(
    'walks to a point, veering %s from the direction of travel',
    (veer, expected) => {
      // Walking up the screen, so right is towards positive x
      const plan = M.planActions({ x: 0, y: 0, rotation: 0 }, [
        M.walkTo({ x: 0, y: -100 }, { beats: 2, veer, bulge: 0.2 }),
      ], around)
      const furthest = plan.path.map((p) => p.x).reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a))
      expect(furthest).toBeCloseTo(expected)
      expect(plan.end).toMatchObject({ x: 0, y: -100, rotation: 0 })
      expect(plan.turns).toEqual([])
    },
  )
})

describe('perform', () => {
  it('refuses to circle a partner after moving away from the starting spot', async () => {
    const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
    await expect(M.perform(dm, [
      M.step(FORWARD, 50, { beats: 1 }),
      M.orbit(Pivots.PARTNER, Turns.RIGHT, 180, { beats: 2 }),
    ], { title: 'test' })).rejects.toThrow('start a new perform')
  })

  it('faces a partner from the spot a dancer has walked to', async () => {
    const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
    const lead = dm.state.dancers[Positions.FIRST_TOP_LEAD]
    const spot = Positions.SECOND_SIDE_LEAD
    await play(M.perform(dm, (dancer) => dancer !== lead ? [] : [
      M.walkTo(M.positionManager.get(dm.state.formation, spot), { beats: 1 }),
      M.face(EndFacing.PARTNER, { beats: 1 }),
    ], { title: 'test' }))
    expect(lead.currentNamedPosition).toBe(spot)
    expect(M.normalizeHeading(lead.arrowAngle)).toBeCloseTo(M.headingToward(dm.state, lead, Positions.SECOND_SIDE_FOLLOW))
  })
})
