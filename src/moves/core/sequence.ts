import { defineMove, getMoveTraits } from './defineMove'
import { makeTickerTimeline, suppressTicker } from './ticker'
import type { DanceMasterInstance, MoveFunction } from '../../types'

export const simultaneously = (numBeats: number, ...moves: MoveFunction[]): MoveFunction =>
  defineMove(
    moves.map((m) => m.name).join(' + '),
    async (dm: DanceMasterInstance) => {
      suppressTicker(true)
      const movePromises = moves.map((m) => m(dm))
      suppressTicker(false)
      const tickerTimeline = makeTickerTimeline(numBeats)
      tickerTimeline.play()
      await Promise.all([...movePromises, tickerTimeline.finished])
    },
    ...moves.flatMap((m) => [...getMoveTraits(m)]),
  )

export class Moves {
  moves: MoveFunction[]

  constructor(moves: MoveFunction[] = []) {
    this.moves = moves
  }

  /** `label` says which dance or figure this is, for warnings */
  async do(danceMaster: DanceMasterInstance, label = ''): Promise<void> {
    for (const [i, move] of this.moves.entries()) {
      await danceMaster.performMove(move, `${label} #${i + 1}`.trim())
    }
  }
}
