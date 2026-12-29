import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  chainFromLines,
  couplesFigureOfEight,
  lineFiguresOfEight,
  ringFromLines,
  sidestepPastPartner,
  wavesOfThreeCouples,
} from '../moves'

export const glencarReel = new CeiliDance('Glencar Reel')
  .withPart('Advance and Retire', new Moves([advanceAndRetire, advanceAndRetire], { bars: 8 }))
  .withPart('Ring', new Moves([ringFromLines], { bars: 8 }))
  .withPart('Sidestep Through', new Moves([sidestepPastPartner], { bars: 8 }))
  .withPart('Figure of Eight', new Moves([lineFiguresOfEight], { bars: 8 }))
  .withPart('Double Figure of Eight', new Moves([couplesFigureOfEight], { bars: 8 }))
  .withPart('The Waves', new Moves([wavesOfThreeCouples], { bars: 8 }))
  .withPart('Full Chain', new Moves([chainFromLines], { bars: 8 }))
