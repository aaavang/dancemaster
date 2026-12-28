import { FigureDance } from './dance'
import {
    Moves,
    quarterCircleLeft,
    twoThreesToTheLeft,
    quarterCircleRight,
    twoThreesToTheRight,
    followsFastInnerCircleLeft,
    clapTwice,
    fastSwitchWithPartner,
    switchWithPartner,
    leadsFastInnerCircleLeft,
    leadAroundAndReturn,
    seeSaw,
    stampAndClap,
    rolyPoly,
    archesTopsLeft,
    threadTheNeedleThroughTops,
    turnCornerOnceByTheRight,
    aroundTheHouse, archesTopsRight, threadTheNeedleThroughSides, turnPartnerOnceByTheRight, fullChain,
} from '../moves'

export const threeTunes = new FigureDance('The Three Tunes')
  // === FIRST ROUND ===
  // Haste to the Wedding (Jig) - Figure 1: Sides (Right Right/Left)
  .withFigure(
    'Circle Right/Left',
    new Moves([
      quarterCircleLeft,
      twoThreesToTheLeft,
      quarterCircleRight,
      twoThreesToTheRight,
      quarterCircleRight,
      twoThreesToTheRight,
      quarterCircleLeft,
      twoThreesToTheLeft,
    ], { bars: 16 }),
  )
  // Haste to the Wedding (Jig) - Figure 2: Rings
  .withFigure(
    'Rings',
    new Moves([
      followsFastInnerCircleLeft,
      clapTwice,
      fastSwitchWithPartner,
      switchWithPartner,
      leadsFastInnerCircleLeft,
      clapTwice,
      fastSwitchWithPartner,
      switchWithPartner,
    ], { bars: 16 }),
  )
  // Leslie's Hornpipe - Figure 1: Lead Around and Return
  .withFigure(
    'Lead Around and Return',
    new Moves([leadAroundAndReturn], { bars: 16 }),
  )
  // Leslie's Hornpipe - Figure 2: Stamp and Clap
  .withFigure(
    'Stamp and Clap',
    new Moves([stampAndClap, stampAndClap], { bars: 16 }),
  )
  // The German Beau (Reel) - Figure 1: See Saw
  .withFigure(
    'See Saw',
    new Moves([aroundTheHouse, seeSaw], { bars: 16 }),
  )
  // The German Beau (Reel) - Figure 2: Roly Poly
  .withFigure(
    'Roly Poly',
    new Moves([rolyPoly], { bars: 24 }),
  )
  // === SECOND ROUND ===
  // Haste to the Wedding (Jig) - Figure 1: Hook and Chain
  .withFigure(
    'Hook and Chain',
    new Moves([
      turnCornerOnceByTheRight,
      fullChain,
      turnPartnerOnceByTheRight,
    ], { bars: 16 }),
  )
  // Leslie's Hornpipe - Figure 1: Arches
  .withFigure(
    'Arches',
    new Moves([archesTopsRight, archesTopsLeft], { bars: 16 }),
  )
  // The German Beau (Reel) - Figure 1: Thread the Needle
  .withFigure(
    'Thread the Needle',
    new Moves([threadTheNeedleThroughTops, threadTheNeedleThroughSides], { bars: 16 }),
  )
  .withSteps((figureDance) => {
    return [
      // First Round
      // Jig: Sides + Rings
      figureDance.figures['Circle Right/Left'],
      figureDance.figures['Rings'],
      // Hornpipe: Lead Around and Return + Stamp and Clap
      figureDance.figures['Lead Around and Return'],
      figureDance.figures['Stamp and Clap'],
      // // Reel: See Saw + Roly Poly
      figureDance.figures['See Saw'],
      figureDance.figures['Roly Poly'],
      // Second Round
      // Jig: Hook and Chain + Rings (reuse)
      figureDance.figures['Hook and Chain'],
      figureDance.figures['Rings'],
      // Hornpipe: Side Under Arms + Stamp and Clap (reuse)
      figureDance.figures['Arches'],
      figureDance.figures['Stamp and Clap'],
      // // Reel: Thread the Needle + Roly Poly (reuse)
      figureDance.figures['Thread the Needle'],
      figureDance.figures['Roly Poly'],
    ]
  })
