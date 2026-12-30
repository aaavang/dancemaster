import { describe, expect, it } from 'vitest'
import { play, setUpDance } from '../helpers/danceFloor'
import { Formations, Positions } from '../../src/enums'
import * as M from '../../src/moves'

const FRAMES_PER_BEAT = 20
const TOTAL_BEATS = 32
// Closer than this, and they are passing each other
const MEETING_DISTANCE = 95

describe('the return chain', () => {
  it('takes 8 bars out and 8 back, meeting everyone at the same pace both ways', async () => {
    const danceMaster = setUpDance(Formations.EIGHT_HAND_SQUARE)
    const dancers = Object.values(danceMaster.state.dancers)
    const lead = danceMaster.state.dancers[Positions.FIRST_TOP_LEAD]
    const home = M.poseOf(lead)
    const others = dancers.filter((dancer) => dancer !== lead && dancer.role !== Positions.FIRST_TOP_FOLLOW)
    const distances = new Map(others.map((dancer) => [dancer.role, [] as number[]]))
    const beatsBefore = M.getBeatsCounted()
    await play(danceMaster.performMove(M.returnChain), () => {
      for (const other of others) distances.get(other.role)!.push(M.distanceBetween(M.poseOf(lead), M.poseOf(other)))
    })
    expect(M.getBeatsCounted() - beatsBefore).toBe(TOTAL_BEATS)
    expect(M.distanceBetween(M.poseOf(lead), home)).toBeLessThan(2)

    /** The beat when the lead was closest to someone in one half of the move */
    const meets = (role: string, [from, to]: number[]) => {
      const half = distances.get(role as never)!.slice(from * FRAMES_PER_BEAT, to * FRAMES_PER_BEAT)
      const closest = Math.min(...half)
      expect(closest, role).toBeLessThan(MEETING_DISTANCE)
      return from + half.indexOf(closest) / FRAMES_PER_BEAT
    }
    const follows = [Positions.SECOND_SIDE_FOLLOW, Positions.SECOND_TOP_FOLLOW, Positions.FIRST_SIDE_FOLLOW]
    const out = follows.map((role) => meets(role, [0, TOTAL_BEATS / 2]))
    const back = follows.map((role) => meets(role, [TOTAL_BEATS / 2, TOTAL_BEATS]))
    // A bar with your partner, then two bars for everyone else
    ;[4, 8, 12].forEach((beat, i) => {
      expect(Math.abs(out[i] - beat), `out, ${follows[i]}`).toBeLessThan(0.6)
      expect(Math.abs(back[i] - (TOTAL_BEATS - beat)), `back, ${follows[i]}`).toBeLessThan(0.6)
    })
  })
})
