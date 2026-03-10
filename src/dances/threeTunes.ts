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
    leadAround,
    seeSaw,
    stampAndClap,
    rolyPoly,
    reverseFullChain,
    fullChainInBeats,
    archesTopsLeft,
    threadTheNeedleThroughTops,
    turnCornerHalfwayByTheRight,
    pullByPartner,
    pullByCorner,
    Directions,
    faceCenter,
    facePartner, aroundTheHouse, archesTopsRight, threadTheNeedleThroughSides, turnPartnerHalfwayByTheRight, fullChain,
    EndFacing,
} from '../moves'
import type { DanceMasterInstance, MoveFunction } from '../types'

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
    ] as MoveFunction[]),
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
    ] as MoveFunction[]),
  )
  // Leslie's Hornpipe - Figure 1: Lead Around
  .withFigure(
    'Lead Around',
    new Moves([leadAround] as MoveFunction[]),
  )
  // Leslie's Hornpipe - Figure 2: Stamp and Clap
  .withFigure(
    'Stamp and Clap',
    new Moves([stampAndClap, stampAndClap] as MoveFunction[]),
  )
  // The German Beau (Reel) - Figure 1: See Saw
  .withFigure(
    'See Saw',
    new Moves([aroundTheHouse, seeSaw] as MoveFunction[]),
  )
  // The German Beau (Reel) - Figure 2: Roly Poly
  .withFigure(
    'Roly Poly',
    new Moves([rolyPoly] as MoveFunction[]),
  )
  // === SECOND ROUND ===
  // Haste to the Wedding (Jig) - Figure 1: Hook and Chain
  .withFigure(
    'Hook and Chain',
    new Moves([
      // Turn corner by the right (2 counts), pull by corner, then full chain
      turnCornerHalfwayByTheRight,
      pullByCorner,
      fullChain,
        turnPartnerHalfwayByTheRight,
        ((dm: DanceMasterInstance) => turnPartnerHalfwayByTheRight(dm, EndFacing.CENTER)) as MoveFunction,
    ] as MoveFunction[]),
  )
  // Leslie's Hornpipe - Figure 1: Arches
  .withFigure(
    'Arches',
    new Moves([archesTopsRight, archesTopsLeft] as MoveFunction[]),
  )
  // The German Beau (Reel) - Figure 1: Thread the Needle
  .withFigure(
    'Thread the Needle',
    new Moves([threadTheNeedleThroughTops, threadTheNeedleThroughSides] as MoveFunction[]),
  )
  .withSteps((figureDance) => {
    return [
      // First Round
      // Jig: Sides + Rings
      figureDance.figures['Circle Right/Left'],
      figureDance.figures['Rings'],
      // Hornpipe: Lead Around + Stamp and Clap
      figureDance.figures['Lead Around'],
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
