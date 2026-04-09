import type { DanceMasterInstance, MoveFunction } from '../types'
import { makeTickerTimeline, suppressTicker } from './utils'

export * from './utils'
export * from './facing'
export * from './partner'
export * from './circle'
export * from './chain'
export * from './house'
export * from './steps'
export * from './special'

export const simultaneously = (numBeats: number, ...moves: MoveFunction[]): MoveFunction =>
  async (dm: DanceMasterInstance) => {
    suppressTicker(true)
    const movePromises = moves.map((m) => m(dm))
    suppressTicker(false)
    const tickerTimeline = makeTickerTimeline(numBeats)
    tickerTimeline.play()
    await Promise.all([...movePromises, tickerTimeline.finished])
  }

export class Moves {
  moves: MoveFunction[]

  constructor(moves: MoveFunction[] = []) {
    this.moves = moves
  }

  async do(danceMaster: DanceMasterInstance): Promise<void> {
    await this.moves.reduce<Promise<unknown>>(
      (promise, move) => promise.then(() => move(danceMaster)),
      Promise.resolve(),
    )
  }
}
