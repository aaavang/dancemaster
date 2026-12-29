import { describe, it, expect } from 'vitest'
import { play, setUpDance } from './helpers/danceFloor'
import { danceMonitor } from '../src/danceMonitor'
import { dances } from '../src/dances'
import { BEATS_PER_BAR, Formations, Relationships } from '../src/enums'
import { getBeatsCounted, positionManager } from '../src/moves'

/** Bars of music in Ár Rincí Foirne, for one time through */
const BARS_IN_THE_BOOK: Record<string, number> = {
  'The Three Tunes': 208,
  'Bonfire Dance': 88,
  'Walls of Limerick': 32,
  'The Sweets of May': 208,
  "St. Patrick's Day": 456,
  'Eight-Hand Reel': 360,
  'Morris Reel': 360,
  'The Cross Reel': 312,
  'High-Cauled Cap': 568,
  'Eight-Hand Jig': 320,
}

const danceAll = async (name: string) => {
  const { formation, executor } = dances[name]
  const danceMaster = setUpDance(formation)
  const warnings: string[] = []
  const stop = danceMonitor.onWarning(({ message }) => warnings.push(message))
  const beatsBefore = getBeatsCounted()
  await play(executor.do())
  stop()
  return { danceMaster, warnings, bars: (getBeatsCounted() - beatsBefore) / BEATS_PER_BAR }
}

describe('dances', () => {
  it.each(Object.keys(dances))('%s runs without choreography warnings, for as long as in the book', async (name) => {
    const { warnings, bars } = await danceAll(name)
    expect(warnings).toEqual([])
    expect(bars).toBe(BARS_IN_THE_BOOK[name])
  }, 30000)

  it.each(['The Three Tunes', 'The Sweets of May', "St. Patrick's Day", 'Eight-Hand Reel', 'Morris Reel', 'The Cross Reel', 'High-Cauled Cap', 'Eight-Hand Jig'])('%s brings everyone home facing the center', async (name) => {
    const { danceMaster } = await danceAll(name)
    for (const dancer of Object.values(danceMaster.state.dancers)) {
      expect(dancer.currentNamedPosition).toBe(dancer.role)
      expect(dancer.arrowAngle).toBeCloseTo(positionManager.get(danceMaster.state.formation, dancer.role).rotation)
    }
  }, 30000)

  it('Bonfire Dance ends in partners\' places, next to someone new', async () => {
    const { danceMaster } = await danceAll('Bonfire Dance')
    for (const { role, currentNamedPosition, arrowAngle } of Object.values(danceMaster.state.dancers)) {
      expect(currentNamedPosition).toBe(danceMaster.getPositionNameFromRelationship(role, Relationships.PARTNER))
      expect(arrowAngle).toBeCloseTo(positionManager.get(Formations.EIGHT_HAND_SQUARE, currentNamedPosition).rotation)
    }
  }, 30000)
})
