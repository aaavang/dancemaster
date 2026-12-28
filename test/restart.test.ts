import { describe, it, expect } from 'vitest'
import { collectWarnings, play, setUpDance } from './helpers/danceFloor'
import { Formations } from '../src/enums'
import { advanceAndRetire, ringingTheBells, stampAndClap } from '../src/moves'
import { pauseAnimations, resumeAnimations } from '../src/playback'
import type { MoveFunction } from '../src/types'

/** Let animation frames run for a while, without waiting for any move to finish */
const runFrames = async (count: number) => {
  let frames = 0
  let done = () => {}
  const enough = new Promise<void>((resolve) => { done = resolve })
  await play(enough, () => { if (++frames >= count) done() })
}

describe('restarting', () => {
  it.each<[string, MoveFunction]>([
    ['a move', advanceAndRetire],
    ['a move made of several others', stampAndClap],
  ])('calls off %s and puts everyone home', async (_, move) => {
    const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
    let isFinished = false
    void dm.performMove(move).then(() => { isFinished = true })
    await runFrames(45)
    dm.restart()

    const dancers = Object.values(dm.state.dancers)
    const poses = () => dancers.map((d) => [d.getTranslation(), d.arrowAngle, d.currentNamedPosition === d.role])
    const atHome = dancers.map((d) => [{ x: 0, y: 0 }, d.position.rotation, true])
    expect(poses()).toEqual(atHome)
    // and nothing carries on in the background
    await runFrames(45)
    expect(poses()).toEqual(atHome)
    expect(isFinished).toBe(false)
  })

  it('dances the next move without warnings', async () => {
    const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
    void dm.performMove(ringingTheBells)
    await runFrames(45)
    dm.restart(Formations.TWO_FACING_TWO)
    expect(Object.keys(dm.state.dancers)).toHaveLength(4)
    expect(await collectWarnings(dm, [advanceAndRetire])).toEqual([])
  })

  it('always gives each place to the same dancer', () => {
    const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
    const colors = () => Object.values(dm.state.dancers).map(({ role, color }) => [role, color])
    dm.restart()
    const before = colors()
    dm.restart()
    expect(colors()).toEqual(before)
  })
})

it('pauses in the middle of a move and carries on from there', async () => {
  const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
  const lead = dm.state.dancers['first-top-lead']
  const dancing = dm.performMove(advanceAndRetire)
  await runFrames(40)
  pauseAnimations()
  const paused = lead.getTranslation()
  expect(paused.y).toBeGreaterThan(10)
  await runFrames(40)
  expect(lead.getTranslation()).toEqual(paused)
  resumeAnimations()
  await play(dancing)
  expect(lead.getTranslation().y).toBeCloseTo(0)
})
