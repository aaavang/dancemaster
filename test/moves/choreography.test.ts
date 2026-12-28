import { describe, it, expect } from 'vitest'
import { measureRotation, play, setUpDance } from '../helpers/danceFloor'
import { Formations, Positions } from '../../src/enums'
import * as M from '../../src/moves'

const { EIGHT_HAND_SQUARE } = Formations
const LEAD = Positions.FIRST_TOP_LEAD
const FOLLOW = Positions.FIRST_TOP_FOLLOW

describe('choreography', () => {
  it('does not move dancers who already face their partner', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.facePartner))
    expect(new Set(Object.values(await measureRotation(dm, M.facePartner)))).toEqual(new Set([0]))
  })

  it('keeps turning left through repeated left quarter houses', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    for (let i = 0; i < 3; i++) {
      for (const net of Object.values(await measureRotation(dm, M.quarterHouseLeft))) expect(net).toBeLessThan(0)
    }
  })

  it('advances in the direction each dancer is facing', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const furthest = async () => {
      let y = 0
      await play(dm.performMove(M.advanceAndRetire), () => {
        const current = dm.state.dancers[LEAD].getTranslation().y
        if (Math.abs(current) > Math.abs(y)) y = current
      })
      return y
    }
    expect(await furthest()).toBeGreaterThan(40)
    await play(dm.performMove(M.allTurnAround))
    expect(await furthest()).toBeLessThan(-40)
    expect(dm.state.dancers[LEAD].getTranslation().y).toBeCloseTo(0)
  })

  it('means the same dancers by "leads" after partners switch places', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.switchWithPartner))
    const net = await measureRotation(dm, M.leadsTurnAround)
    expect(net[LEAD]).toBe(180)
    expect(net[FOLLOW]).toBe(0)
  })

  it('ends a reverse chain facing your partner', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.reverseHalfChain))
    const [lead, follow] = [dm.state.dancers[LEAD], dm.state.dancers[FOLLOW]]
    expect(lead.arrowAngle).toBeCloseTo(M.headingToward(dm.state, lead, follow.currentNamedPosition))
  })

  it.each([
    ['tops', M.threadTheNeedleThroughTops, -360],
    ['sides', M.threadTheNeedleThroughSides, 360],
  ])('turns everyone the same way round when threading the needle through the %s', async (_, move, expected) => {
    const net = Object.values(await measureRotation(setUpDance(EIGHT_HAND_SQUARE), move))
    expect(net.filter((degrees) => degrees !== 0)).toEqual(Array(6).fill(expected))
  })

  it('knows dancers are home after leading around', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.switchWithPartner))
    await play(dm.performMove(M.leadAround))
    for (const dancer of Object.values(dm.state.dancers)) expect(dancer.currentNamedPosition).toBe(dancer.role)
  })
})
