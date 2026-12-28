import type { DanceMasterInstance, MoveFunction } from '../types'
import { defineMove, getMoveTraits } from './defineMove'
import { makeTickerTimeline, suppressTicker } from './utils'
import './traits'

export * from './utils'
export * from './turn'
export * from './actions'
export * from './perform'
export * from './defineMove'
export * from './facing'
export * from './partner'
export * from './circle'
export * from './chain'
export * from './house'
export * from './steps'
export * from './special'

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
