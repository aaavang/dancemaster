import { describe, it, expect } from 'vitest'
import { setUpDance } from '../helpers/danceFloor'
import { Formations } from '../../src/enums'
import { advanceAndRetire, getDanceMaster } from '../../src/moves'

// Nothing is registered yet when the first test runs, so the order matters
describe('dance master registry', () => {
  it('explains what to do when a move is danced too early', async () => {
    await expect(advanceAndRetire()).rejects.toThrow('call registerDanceMaster')
  })

  it('returns the dance master registered last', () => {
    const first = setUpDance(Formations.EIGHT_HAND_SQUARE)
    expect(getDanceMaster()).toBe(first)
    const second = setUpDance(Formations.TWO_FACING_TWO)
    expect(getDanceMaster()).toBe(second)
  })
})
