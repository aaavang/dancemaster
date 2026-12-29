import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  castOffUnderOneArch,
  firstCoupleDownTheCentre,
  passThroughPartner,
  risingStep,
  underTheBridge,
} from '../moves'

const across = [risingStep, risingStep, advanceAndRetire, risingStep, risingStep, passThroughPartner]

export const bridgeOfAthlone = new CeiliDance('Bridge of Athlone')
  .withPart('Rising Step, Advance and Retire', new Moves([...across, ...across], { bars: 32 }))
  .withPart('Down the Centre', new Moves([firstCoupleDownTheCentre], { bars: 8 }))
  // 8 bars down the outside, and then up under the arch
  .withPart('Cast Off', new Moves([castOffUnderOneArch], { bars: 16 }))
  .withPart('The Bridge', new Moves([underTheBridge], { bars: 16 }))
