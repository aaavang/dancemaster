import { describe, it, expect } from 'vitest'
import { play, setUpDance } from '../helpers/danceFloor'
import { EndFacing, Formations, Pivots, StepDirections, Turns } from '../../src/enums'
import * as M from '../../src/moves'
import type { Action, Surroundings } from '../../src/moves'
import type { MoveFunction } from '../../src/types'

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
})

describe('perform', () => {
  // These figures are still written the old way, which makes them a good check on orbit
  it.each<[string, MoveFunction, Action[]]>([
    ['turning your partner by the right', M.turnPartnerHalfwayByTheRight, [
      M.face(EndFacing.PARTNER, { beats: 1 }),
      M.orbit(Pivots.PARTNER, Turns.RIGHT, 180, { beats: 2 }),
    ]],
    ['turning your corner by the left', M.turnCornerHalfwayByTheLeft, [
      M.face(EndFacing.CORNER, { beats: 1 }),
      M.orbit(Pivots.CORNER, Turns.LEFT, 180, { beats: 2 }),
    ]],
    ['a quarter circle left', M.quarterCircleLeft, [M.orbit(Pivots.SET_CENTER, Turns.RIGHT, 90, { beats: 4 })]],
  ])('%s ends up the same as the existing move', async (_, move, actions) => {
    const finish = async (toDance: MoveFunction) => {
      const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
      await play(dm.performMove(toDance))
      return Object.fromEntries(Object.values(dm.state.dancers).map((dancer) => {
        const { x, y } = dancer.getTranslation()
        return [dancer.role, {
          x: Math.round(x) + 0, y: Math.round(y) + 0,
          heading: Math.round(dancer.arrowAngle) % 360, spot: dancer.currentNamedPosition,
        }]
      }))
    }
    expect(await finish((dm) => M.perform(dm, actions, { title: 'test' }))).toEqual(await finish(move))
  })
})
