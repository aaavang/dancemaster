import anime from 'animejs'
import { BEATS } from '../../enums'
import { wait } from '../core/actions'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { addPulse } from './pulse'
import type { Dancer } from '../../types'

const NUM_BEATS = 4

/** What the jig's rising step looks like: a hop and then three taps, for as many steps as you like */
export const risingStepHops = (dancer: Dancer, steps = 1): anime.AnimeTimelineInstance => {
  // A pulse has four parts
  const hops = anime.timeline({ duration: BEATS / 4, autoplay: false })
  for (let i = 0; i < steps * NUM_BEATS; i++) addPulse(hops, dancer.arrowId, i % NUM_BEATS === 0 ? 1.3 : 1.1)
  return hops
}

/** Some dancers dance the jig's rising step on the spot, while the others stand still */
export const risingStepBy = (dancers: Dancer[]): Promise<void> =>
  perform([wait(NUM_BEATS)], { title: 'Rising Step', alongside: dancers.map((dancer) => risingStepHops(dancer)) })

export const risingStep = (): Promise<void> => risingStepBy(Object.values(getDanceMaster().state.dancers))
