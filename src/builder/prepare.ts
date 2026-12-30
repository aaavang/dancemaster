import { CeiliDance } from '../dances/dance'
import { danceMonitor } from '../danceMonitor'
import { outlineDance } from '../explorer/outline'
import { Moves, distanceBetween, poseOf, positionManager } from '../moves'
import type { DanceMaster } from '../danceMaster'
import type { DanceToExplore, OutlinePart } from '../explorer/outline'
import type { MoveFunction, Position } from '../types'
import type { Place } from './edits'
import type { Made } from './made'
import type { MoveBook } from './moveBook'

export const idOf = ({ figure, step }: Place): string => `${figure}.${step}`

export interface Prepared {
  dance: DanceToExplore
  /** What a step is called in the dance, by its place in the list. Some steps can't be danced, and are left out. */
  partOf: Map<string, string>
  placeOf: Map<string, string>
}

/** Something you're making, ready to dance. A move is danced as if it were a figure, so you can follow its steps. */
export function prepare({ name, formation, figures }: Made, book: MoveBook): Prepared {
  const [partOf, placeOf] = [new Map<string, string>(), new Map<string, string>()]
  const executor = new CeiliDance(name)
  figures.forEach((figure, f) => {
    const moves: MoveFunction[] = []
    figure.steps.forEach((names, s) => {
      const move = book.findStep(names, formation)
      if (!move) return
      const [place, part] = [idOf({ figure: f, step: s }), idOf({ figure: f, step: moves.length })]
      partOf.set(place, part)
      placeOf.set(part, place)
      moves.push(move)
    })
    executor.withPart(figure.name, new Moves(moves))
  })
  return { dance: { name, formation, executor }, partOf, placeOf }
}

export interface Checked {
  outline: OutlinePart[]
  beats: number
  /** Without repeats */
  warnings: string[]
  /** Whoever doesn't end in the place they started from */
  awayFromHome: Position[]
}

const NEAR_ENOUGH = 5

/** Dance all of it out of sight, to find out how long everything takes and what goes wrong */
export async function check(danceMaster: DanceMaster, dance: DanceToExplore): Promise<Checked> {
  const warnings = new Set<string>()
  const stop = danceMonitor.onWarning(({ message }) => warnings.add(message))
  try {
    const outline = await outlineDance(danceMaster, dance)
    const awayFromHome = Object.values(danceMaster.state.dancers)
      .filter((dancer) => distanceBetween(poseOf(dancer), positionManager.get(dance.formation, dancer.role)) > NEAR_ENOUGH)
      .map(({ role }) => role)
    const beats = outline.reduce((total, figure) => total + figure.beats, 0)
    return { outline, beats, warnings: [...warnings], awayFromHome }
  } finally {
    stop()
  }
}
