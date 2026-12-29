import { dances } from '../dances'
import { moveCategories } from '../moveCatalog'
import { getSimultaneousMoves } from '../moves'
import { getNamesUsedBy } from './moveText'
import type { DanceSection } from '../dances/dance'
import type { MoveFunction } from '../types'

export interface DanceUse {
  dance: string
  figures: FigureUse[]
}

export interface FigureUse {
  name: string
  /** The moves it's only a part of there. Empty if the figure has it as a move of its own. */
  within: string[]
}

const catalog = new Set(Object.values(moveCategories).flat().map(({ name }) => name))

/** The names of a move, and of the ones danced at the same time in it */
const namesOf = (move: MoveFunction): string[] => [move.name, ...getSimultaneousMoves(move).flatMap(namesOf)]

const movesWithin = new Map<string, Set<string>>()

/** Every move in the catalog that another one is made with, and the ones those are made with */
function getMovesWithin(name: string): Set<string> {
  const known = movesWithin.get(name)
  if (known) return known
  const within = new Set<string>()
  movesWithin.set(name, within)
  for (const used of getNamesUsedBy(name)) {
    if (!catalog.has(used) || used === name) continue
    within.add(used)
    for (const deeper of getMovesWithin(used)) within.add(deeper)
  }
  return within
}

/** Moves for the tops share their code with the ones for the sides, so go by the names for which couples dance */
function areForDifferentCouples(one: string, other: string): boolean {
  const [areTops, areSides] = [/^((first|second)T|t)op/, /^((first|second)S|s)ide(s?[A-Z])/]
  return (areTops.test(one) && areSides.test(other)) || (areSides.test(one) && areTops.test(other))
}

function getFigureUse(name: string, section: DanceSection): FigureUse | undefined {
  const danced = new Set(section.moves.moves.flatMap(namesOf))
  if (danced.has(name)) return { name: section.name, within: [] }
  const within = [...danced].filter((move) => getMovesWithin(move).has(name) && !areForDifferentCouples(move, name))
  return within.length > 0 ? { name: section.name, within } : undefined
}

/** Which dances have a move in them, and where */
export function getDanceUses(name: string): DanceUse[] {
  return Object.values(dances).flatMap(({ name: dance, executor }) => {
    // Dances often come back to the same figure
    const sections = new Map(executor.sections().map((section) => [section.name, section]))
    const figures = [...sections.values()].flatMap((section) => getFigureUse(name, section) ?? [])
    return figures.length > 0 ? [{ dance, figures }] : []
  })
}
