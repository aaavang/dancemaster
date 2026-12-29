import { CeiliDance } from './dance'
import {
  Moves,
  advanceAndRetire,
  castOffUnderOneArch,
  firstLeadSwingsLastFollow,
  firstLeadTurnsLastFollowByTheLeft,
  firstLeadTurnsLastFollowByTheRight,
  lastLeadSwingsFirstFollow,
  lastLeadTurnsFirstFollowByTheLeft,
  lastLeadTurnsFirstFollowByTheRight,
  linkArmsDownTheLine,
  risingStep,
} from '../moves'

export const haymakersJig = new CeiliDance("Haymakers' Jig")
  .withPart(
    'Advance and Retire',
    new Moves([advanceAndRetire, advanceAndRetire, risingStep, risingStep, advanceAndRetire], { bars: 16 }),
  )
  .withPart(
    'Turn in Centre',
    new Moves(
      [
        firstLeadTurnsLastFollowByTheRight,
        lastLeadTurnsFirstFollowByTheRight,
        firstLeadTurnsLastFollowByTheLeft,
        lastLeadTurnsFirstFollowByTheLeft,
      ],
      { bars: 16 },
    ),
  )
  .withPart('Swing in Centre', new Moves([firstLeadSwingsLastFollow, lastLeadSwingsFirstFollow], { bars: 16 }))
  // The book doesn't say how long these two take
  .withPart('Link Arms', new Moves([linkArmsDownTheLine], { bars: 24 }))
  .withPart('Arch', new Moves([castOffUnderOneArch], { bars: 16 }))
