import anime from 'animejs'
import { BEATS, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { addPulse } from './pulse'

const NUM_BEATS = 4

/** Dance the jig's rising step on the spot: a hop, then three taps */
export const risingStep = (): Promise<void> => {
  const hops = Object.values(getDanceMaster().state.dancers).map((dancer) => {
    // A pulse has four parts
    const hop = anime.timeline({ duration: BEATS / 4, autoplay: false })
    addPulse(hop, dancer.arrowId, 1.3)
    for (let i = 1; i < NUM_BEATS; i++) addPulse(hop, dancer.arrowId, 1.1)
    return hop
  })
  return perform([step(StepDirections.FORWARD, 0, { beats: NUM_BEATS })], { title: 'Rising Step', alongside: hops })
}
