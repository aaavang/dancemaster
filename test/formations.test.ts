import { describe, it, expect } from 'vitest'
import { play, setUpDance } from './helpers/danceFloor'
import { Directions, Formations, Relationships } from '../src/enums'
import { headingBetween, positionManager } from '../src/moves'
import type { Formation } from '../src/types'

const DANCER_SIZE = 75
const RINGS: Formation[] = [Formations.THREE_COUPLE_RING, Formations.SIX_COUPLE_RING, Formations.EIGHT_COUPLE_RING]
const LINES: Formation[] = [
  Formations.TWO_COUPLE_LINES, Formations.THREE_COUPLE_LINES, Formations.FIVE_COUPLE_LINES, Formations.SIX_COUPLE_LINES,
  Formations.ALTERNATING_LINES,
]

describe('formations', () => {
  it.each(Object.values(Formations))('%s has room for everyone', (formation) => {
    const places = Object.values(setUpDance(formation).state.dancers).map(({ position }) => position)
    expect(places.length).toBeGreaterThan(3)
    places.forEach((a, i) => {
      for (const b of places.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(DANCER_SIZE)
    })
  })

  it.each(RINGS)('has every follow on her partner\'s right in %s, and the next couple beyond her', (formation) => {
    const dm = setUpDance(formation)
    for (const role of Object.keys(dm.state.dancers) as (keyof typeof dm.state.dancers)[]) {
      const spot = role as Parameters<typeof dm.isLead>[0]
      const here = positionManager.get(formation, spot)
      const next = positionManager.get(formation, dm.getNextPosition(Directions.RIGHT, spot))
      // Facing in, the next one along is to the right: a bit more than 90 degrees clockwise is behind you
      const toTheirRight = (headingBetween(here, next) - here.rotation + 360) % 360
      expect(toTheirRight).toBeGreaterThan(45)
      expect(toTheirRight).toBeLessThan(90)
    }
  })

  it.each(LINES)('has partners facing each other in %s', (formation) => {
    const dm = setUpDance(formation)
    for (const { role, position } of Object.values(dm.state.dancers)) {
      const partner = positionManager.get(formation, dm.getPositionNameFromRelationship(role, Relationships.PARTNER))
      expect(headingBetween(position, partner)).toBeCloseTo(position.rotation)
    }
  })

  it('brings in more dancers when a formation needs them, and seats four of them afterwards', async () => {
    const dm = setUpDance(Formations.EIGHT_HAND_SQUARE)
    await play(dm.transitionToFormation(Formations.EIGHT_COUPLE_RING))
    expect(Object.keys(dm.state.dancers)).toHaveLength(16)
    for (const dancer of Object.values(dm.state.dancers)) expect(dancer.currentNamedPosition).toBe(dancer.role)
    await play(dm.transitionToFormation(Formations.TWO_FACING_TWO))
    expect(Object.keys(dm.state.dancers)).toHaveLength(4)
    expect(dm.pool.filter((dancer) => dancer.isSeated)).toHaveLength(4)
  })
})
