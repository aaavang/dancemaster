import { danceMonitor } from '../../danceMonitor'
import { defineMove, getMoveTraits } from './defineMove'
import { getDanceMaster } from './registry'
import { makeTickerTimeline, measureBeats } from './ticker'
import type { MoveFunction } from '../../types'

/**
 * Dance several moves at once. They should all take the same number of beats, apart from quick adjustments that
 * don't count any, such as facing the center.
 */
export const simultaneously = (...moves: MoveFunction[]): MoveFunction =>
  defineMove(
    moves.map((m) => m.name).join(' + '),
    async () => {
      const started = moves.map((move) => ({ name: move.name, ...measureBeats(() => move()) }))
      const counted = started.filter(({ beats }) => beats > 0)
      if (new Set(counted.map(({ beats }) => beats)).size > 1) danceMonitor.reportUnevenBeats(counted)

      const dancing: Promise<unknown>[] = started.map(({ result }) => result)
      if (counted.length > 0) {
        const tickerTimeline = makeTickerTimeline(Math.max(...counted.map(({ beats }) => beats)))
        tickerTimeline.play()
        dancing.push(tickerTimeline.finished)
      }
      await Promise.all(dancing)
    },
    ...moves.flatMap((m) => [...getMoveTraits(m)]),
  )

export class Moves {
  moves: MoveFunction[]

  constructor(moves: MoveFunction[] = []) {
    this.moves = moves
  }

  /** `label` says which dance or figure this is, for warnings */
  async do(label = ''): Promise<void> {
    const danceMaster = getDanceMaster()
    for (const [i, move] of this.moves.entries()) {
      await danceMaster.performMove(move, `${label} #${i + 1}`.trim())
    }
  }
}
