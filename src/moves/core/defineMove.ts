import type { Formation, MoveFunction, MoveTrait } from '../../types'

const moveTraits = new WeakMap<MoveFunction, ReadonlySet<MoveTrait>>()
const moveFormations = new WeakMap<MoveFunction, Formation[]>()

/** The only formations a move can be danced in, if it said so. Most work in any that has couples facing each other. */
export function getMoveFormations(move: MoveFunction): Formation[] | undefined {
  return moveFormations.get(move)
}

export function declareFormation(moves: MoveFunction[], ...formations: Formation[]): void {
  for (const move of moves) moveFormations.set(move, formations)
}

export function getMoveTraits(move: MoveFunction): ReadonlySet<MoveTrait> {
  return moveTraits.get(move) ?? new Set()
}

/** Tell the dance monitor about unusual things these moves do on purpose */
export function declareTraits(moves: MoveFunction[], ...traits: MoveTrait[]): void {
  for (const move of moves) {
    moveTraits.set(move, new Set([...getMoveTraits(move), ...traits]))
  }
}

/** Name a move that is written inline, so warnings can say which one it was */
export function defineMove(name: string, move: MoveFunction, ...traits: MoveTrait[]): MoveFunction {
  Object.defineProperty(move, 'name', { value: name })
  declareTraits([move], ...traits)
  return move
}
