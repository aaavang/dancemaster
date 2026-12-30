import { expect, it } from 'vitest'
import { setUpDance } from './helpers/danceFloor'
import { dances } from '../src/dances'
import { BEATS, BEATS_PER_BAR } from '../src/enums'
import { headerManager } from '../src/header'
import { getBeatsCounted, perform, wait } from '../src/moves'
import { skipAhead } from '../src/playback'

/** How long something really takes, and how many beats were counted and shown meanwhile */
async function measure(dance: () => Promise<unknown>) {
  const [counted, shown] = [getBeatsCounted(), headerManager.count]
  let time = 0
  await skipAhead(dance, { onSkip: (ms) => { time += ms } })
  return {
    beats: Math.round((time / BEATS) * 1000) / 1000,
    counted: getBeatsCounted() - counted,
    shown: headerManager.count - shown,
  }
}

it.each(Object.keys(dances))('%s takes as long as its music', async (name) => {
  const { formation, executor } = dances[name]
  setUpDance(formation).restart()
  const beats = executor.sections().reduce((total, { moves }) => total + moves.bars! * BEATS_PER_BAR, 0)
  expect(await measure(() => executor.do())).toEqual({ beats, counted: beats, shown: beats })
}, 30000)

it('shows each beat when it is over, even if one move ends and another starts in the middle of it', async () => {
  const danceMaster = setUpDance('EIGHT_HAND_SQUARE')
  danceMaster.restart()
  const waitFor = (beats: number) => measure(() => perform([wait(beats)], { title: 'Wait' }))
  expect(await waitFor(3.5)).toEqual({ beats: 3.5, counted: 3.5, shown: 3 })
  expect(await waitFor(0.25)).toEqual({ beats: 0.25, counted: 0.25, shown: 0 })
  expect(await waitFor(1.25)).toEqual({ beats: 1.25, counted: 1.25, shown: 2 })
  expect(await waitFor(2)).toEqual({ beats: 2, counted: 2, shown: 2 })

  // Starting over is always on the beat
  await waitFor(0.5)
  danceMaster.restart()
  expect(await waitFor(1)).toEqual({ beats: 1, counted: 1, shown: 1 })
})
