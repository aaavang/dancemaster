import { describe, expect, it } from 'vitest'
import { setUpDance } from './helpers/danceFloor'
import { dances } from '../src/dances'
import { BEATS_PER_BAR, Formations } from '../src/enums'
import { outlineDance } from '../src/explorer/outline'
import { describeBars } from '../src/explorer/partTree'
import { extendedSides, Moves, simultaneously, topsAdvanceAndRetire, sidesAdvanceAndRetire } from '../src/moves'
import { CeiliDance } from '../src/dances/dance'
import type { OutlinePart } from '../src/explorer/outline'

const everyPart = (parts: OutlinePart[]): OutlinePart[] => parts.flatMap((part) => [part, ...everyPart(part.parts)])

const sample = {
  name: 'Sample',
  formation: Formations.EIGHT_HAND_SQUARE,
  executor: new CeiliDance('Sample')
    .withPart('Sides', new Moves([extendedSides]))
    .withPart('In and Out', new Moves([simultaneously('In and Out', topsAdvanceAndRetire, sidesAdvanceAndRetire)])),
}

describe('the outline of a dance', () => {
  it('has figures, their moves, and what those are made of', async () => {
    const outline = await outlineDance(setUpDance(sample.formation), sample)
    const [sides, inAndOut] = outline
    expect([sides.name, sides.id, sides.startBeat, sides.beats]).toEqual(['Sides', '0', 0, 16])
    expect(sides.parts.map(({ name }) => name)).toEqual(['extendedSides'])
    expect(sides.parts[0].parts.map(({ id, name, startBeat, beats }) => [id, name, startBeat, beats])).toEqual([
      ['0.0.0', 'switchWithPartner', 0, 4],
      ['0.0.1', 'risingStep', 4, 4],
      ['0.0.2', 'switchWithCorner', 8, 4],
      ['0.0.3', 'risingStep', 12, 4],
    ])
    expect(inAndOut.parts[0].isAllAtOnce).toBe(true)
    expect(inAndOut.parts[0].parts.map(({ name, startBeat, beats }) => [name, startBeat, beats])).toEqual([
      ['topsAdvanceAndRetire', 16, 8],
      ['sidesAdvanceAndRetire', 16, 8],
    ])
  })

  it.each(Object.keys(dances))('accounts for all of %s', async (name) => {
    const { formation, executor } = dances[name]
    const outline = await outlineDance(setUpDance(formation), dances[name])
    const sections = executor.sections()
    expect(outline.map(({ name }) => name)).toEqual(sections.map(({ name }) => name))
    expect(outline.map(({ beats }) => beats / BEATS_PER_BAR)).toEqual(sections.map(({ moves }) => moves.bars))
    expect(everyPart(outline).filter((part) => !part.name)).toEqual([])
    for (const { startBeat, beats, parts } of everyPart(outline)) {
      for (const part of parts) {
        expect(part.startBeat).toBeGreaterThanOrEqual(startBeat)
        expect(part.startBeat + part.beats).toBeLessThanOrEqual(startBeat + beats + 0.01)
      }
    }
  }, 30000)
})

it.each([
  [0, 16, '1–8'],
  [16, 2, '9'],
  [17, 1, '9'],
  [17, 2, '9–10'],
  [4, 0, ''],
])('from beat %d for %d beats is danced in bar %s', (startBeat, beats, expected) => {
  expect(describeBars({ id: '0', name: '', startBeat, beats, isAllAtOnce: false, parts: [] })).toBe(expected)
})
