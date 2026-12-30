import { BEATS_PER_BAR } from '../../enums'
import { danceMonitor } from '../../danceMonitor'
import { headerManager } from '../../header'
import { declareSimultaneous, defineMove, getMoveTraits } from './defineMove'
import { partsOfThis } from './parts'
import { getDanceMaster } from './registry'
import { getBeatsCounted, makeTickerTimeline, measureBeats } from './ticker'
import type { MoveFunction } from '../../types'

/**
 * Dance several moves at once, under one title. They should all take the same number of beats, apart from quick
 * adjustments that don't count any, such as facing the center.
 */
export const simultaneously = (title: string, ...moves: MoveFunction[]): MoveFunction =>
  declareSimultaneous(defineMove(
    moves.map((m) => m.name).join(' + '),
    () => headerManager.keepTitle(title, async () => {
      const part = partsOfThis({ atTheSameTime: true })
      const started = moves.map((move) => ({ name: move.name, ...measureBeats(() => part(move)) }))
      const counted = started.filter(({ beats }) => beats > 0)
      if (new Set(counted.map(({ beats }) => beats)).size > 1) danceMonitor.reportUnevenBeats(counted)

      const dancing: Promise<unknown>[] = started.map(({ result }) => result)
      if (counted.length > 0) {
        const tickerTimeline = makeTickerTimeline(Math.max(...counted.map(({ beats }) => beats)))
        tickerTimeline.play()
        dancing.push(tickerTimeline.finished)
      }
      await Promise.all(dancing)
    }),
    ...moves.flatMap((m) => [...getMoveTraits(m)]),
  ), moves)

export class Moves {
  moves: MoveFunction[]
  /** How much music these moves should take */
  bars?: number

  constructor(moves: MoveFunction[] = [], { bars }: { bars?: number } = {}) {
    this.moves = moves
    this.bars = bars
  }

  /** `label` says which dance or figure this is, for warnings */
  async do(label = ''): Promise<void> {
    const danceMaster = getDanceMaster()
    const beatsBefore = getBeatsCounted()
    const part = partsOfThis()
    for (const [i, move] of this.moves.entries()) {
      await part(move.name, () => danceMaster.performMove(move, `${label} #${i + 1}`.trim()))
    }
    if (this.bars === undefined) return
    const beats = getBeatsCounted() - beatsBefore
    if (beats !== this.bars * BEATS_PER_BAR) danceMonitor.reportWrongLength(label, beats, this.bars)
  }
}
