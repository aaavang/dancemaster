import { describe, it, expect } from 'vitest'
import { collectWarnings, play, setUpDance } from './helpers/danceFloor'
import { Formations, MoveTraits, Positions, Turns, WarningKinds } from '../src/enums'
import { Moves, advanceAndRetire, defineMove, getDanceMaster, turnDancer } from '../src/moves'
import { danceMonitor } from '../src/danceMonitor'
import type { Dancer, MoveFunction } from '../src/types'

const lead = (): Dancer => getDanceMaster().state.dancers[Positions.FIRST_TOP_LEAD]
const warningsFor = async (move: MoveFunction) =>
  collectWarnings(setUpDance(Formations.TWO_FACING_TWO), [move])

describe('DanceMonitor', () => {
  it('reports a figure that is the wrong length', async () => {
    setUpDance(Formations.TWO_FACING_TWO)
    const warnings: { kind: string; message: string }[] = []
    const stop = danceMonitor.onWarning(({ kind, message }) => warnings.push({ kind, message }))
    await play(new Moves([advanceAndRetire], { bars: 4 }).do('Good Figure'))
    await play(new Moves([advanceAndRetire], { bars: 8 }).do('Short Figure'))
    stop()
    expect(warnings).toEqual([{
      kind: WarningKinds.WRONG_LENGTH,
      message: 'Short Figure: should take 8 bars (16 beats), but took 8 beats',
    }])
  })

  it('names the move, the dancer and the turn in a full spin', async () => {
    const warnings = await warningsFor(
      defineMove('badMove', () => turnDancer(lead(), { turn: Turns.LEFT, degrees: 360, beats: 4 })),
    )
    expect(warnings).toEqual([
      { kind: WarningKinds.FULL_SPIN, message: 'badMove: first-top-lead turned LEFT 360° without stopping' },
    ])
  })

  it('adds up separate turns in the same direction', async () => {
    const half = { turn: Turns.RIGHT, degrees: 200, beats: 2 }
    const warnings = await warningsFor(() => turnDancer(lead(), [half, half]))
    expect(warnings.map((w) => w.kind)).toEqual([WarningKinds.FULL_SPIN])
  })

  it('accepts turning there and back, and deliberate full turns', async () => {
    expect(await warningsFor(() => turnDancer(lead(), [
      { turn: Turns.RIGHT, degrees: 270, beats: 3 },
      { turn: Turns.LEFT, degrees: 270, beats: 3 },
      { turn: Turns.RIGHT, degrees: 360, beats: 4, fullTurn: true },
    ]))).toEqual([])
  })

  it('reports a dancer who snaps around', async () => {
    const warnings = await warningsFor(
      defineMove('badMove', () => turnDancer(lead(), { turn: Turns.RIGHT, degrees: 180, beats: 1 })),
    )
    expect(warnings).toEqual([
      { kind: WarningKinds.SNAP, message: 'badMove: first-top-lead snapped around 180° within a beat' },
    ])
  })

  it('adds up quick turns one after the other, and notices sudden jumps', async () => {
    const quarter = { turn: Turns.RIGHT, degrees: 90, beats: 0.5 }
    const kinds = async (move: MoveFunction) => (await warningsFor(move)).map((w) => w.kind)
    expect(await kinds(() => turnDancer(lead(), quarter))).toEqual([])
    expect(await kinds(() => turnDancer(lead(), [quarter, quarter]))).toEqual([WarningKinds.SNAP])
    expect(await kinds(() => turnDancer(lead(), { ...quarter, beats: 0.1 }))).toEqual([WarningKinds.SNAP])
  })

  it('accepts whipping around on purpose', async () => {
    const whip = () => turnDancer(lead(), { turn: Turns.RIGHT, degrees: 180, beats: 1 })
    expect(await warningsFor(defineMove('whip', whip, MoveTraits.FAST_TURNS))).toEqual([])
  })

  it('reports a turn that went the opposite way to the one requested', async () => {
    const warnings = await warningsFor(() =>
      turnDancer(lead(), { to: 315, turn: Turns.RIGHT, maxDegrees: 270, beats: 1 }))
    expect(warnings.map((w) => w.kind)).toEqual([WarningKinds.WRONG_WAY])
  })

  it('reports two turns fighting over one dancer', async () => {
    const turn = { turn: Turns.RIGHT, degrees: 90, beats: 2 }
    const warnings = await warningsFor(() => Promise.all([turnDancer(lead(), turn), turnDancer(lead(), turn)]))
    expect(warnings.map((w) => w.kind)).toContain(WarningKinds.OVERLAPPING_TURNS)
  })

  it('reports rotation that bypasses turnDancer', async () => {
    const warnings = await warningsFor(async () => {
      lead().arrowElem.style.transform = 'rotate(360deg)'
    })
    expect(warnings.map((w) => w.kind)).toEqual([WarningKinds.UNEXPECTED_HEADING])
  })

  it('reports dancers who end up off their spot or sharing one', async () => {
    const warnings = await warningsFor(async () => {
      lead().currentNamedPosition = Positions.FIRST_TOP_FOLLOW
    })
    expect(warnings.map((w) => w.kind)).toEqual([
      WarningKinds.OFF_SPOT, WarningKinds.SHARED_SPOT, WarningKinds.SHARED_SPOT,
    ])
  })
})
