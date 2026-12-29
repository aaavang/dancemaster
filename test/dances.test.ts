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
  'Four-Hand Reel': 256,
  'Humours of Bandon': 304,
  'Trip to the Cottage': 336,
  'Siege of Carrick': 32,
  'Antrim Reel': 64,
  'An Rince Mór': 40,
  'Rince Fada': 32,
  'Haste to the Wedding': 40,
  'Glencar Reel': 56,
  "Haymakers' Jig": 88,
  'Bridge of Athlone': 72,
  'Waves of Tory': 96,
  'Gates of Derry': 80,
  'Harvest-Time Jig': 64,
  'Fairy Reel': 96,
  'Rakes of Mallow': 40,
  'Siege of Ennis': 32,
  'Duke Reel': 232,
  "Lannigan's Ball": 112,
  'Sixteen-Hand Reel': 536,
}

/** Dances that go on with someone new the next time through */
const PROGRESSIVE = [
  'Bonfire Dance', 'Walls of Limerick', 'Siege of Carrick', 'Antrim Reel', 'Rince Fada', 'Haste to the Wedding', "Haymakers' Jig",
  'Bridge of Athlone', 'Waves of Tory', 'Gates of Derry', 'Harvest-Time Jig', 'Fairy Reel',
  'Rakes of Mallow', 'Siege of Ennis',
]
const ENDS_AT_HOME = Object.keys(BARS_IN_THE_BOOK).filter((name) => !PROGRESSIVE.includes(name))

/** How close dancers may get, from middle to middle. They are 75 pixels wide. */
const CLEARANCE = 72
/** Dances where they get closer than that, at times */
const GETS_CLOSER = ['The Three Tunes', 'Bonfire Dance', 'Walls of Limerick', 'The Sweets of May']

const danceAll = async (name: string) => {
  const { formation, executor } = dances[name]
  const danceMaster = setUpDance(formation)
  const warnings: string[] = []
  const stop = danceMonitor.onWarning(({ message }) => warnings.push(message))
  const beatsBefore = getBeatsCounted()
  let closest = Infinity
  const dancers = Object.values(danceMaster.state.dancers)
  const homes = dancers.map(({ role }) => positionManager.get(formation, role))
  await play(executor.do(), () => {
    const places = dancers.map((dancer, i) => {
      const { x, y } = dancer.getTranslation()
      return { x: homes[i].x + x, y: homes[i].y + y }
    })
    places.forEach((a, i) => {
      for (const b of places.slice(i + 1)) closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y))
    })
  })
  stop()
  return { danceMaster, warnings, bars: (getBeatsCounted() - beatsBefore) / BEATS_PER_BAR, closest }
}

describe('dances', () => {
  it.each(Object.keys(dances))('%s runs without choreography warnings, for as long as in the book', async (name) => {
    const { warnings, bars, closest } = await danceAll(name)
    expect(warnings).toEqual([])
    expect(bars).toBe(BARS_IN_THE_BOOK[name])
    if (!GETS_CLOSER.includes(name)) expect(closest).toBeGreaterThan(CLEARANCE)
  }, 30000)

  it.each(ENDS_AT_HOME)('%s brings everyone home facing the center', async (name) => {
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
