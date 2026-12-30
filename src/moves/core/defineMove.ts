import type { Formation, MoveFunction, MoveTrait } from '../../types'

const moveTraits = new WeakMap<MoveFunction, ReadonlySet<MoveTrait>>()
const moveFormations = new WeakMap<MoveFunction, Formation[]>()
const simultaneousMoves = new WeakMap<MoveFunction, readonly MoveFunction[]>()

/** The only formations a move can be danced in, if it said so. The others can be danced in all of them. */
export function getMoveFormations(move: MoveFunction): Formation[] | undefined {
  return moveFormations.get(move)
}

export const canBeDancedIn = (move: MoveFunction, formation: Formation): boolean =>
  getMoveFormations(move)?.includes(formation) ?? true

export function declareFormation(moves: MoveFunction[], ...formations: Formation[]): void {
  for (const move of moves) moveFormations.set(move, formations)
}

/** The moves danced at the same time in one made with `simultaneously` */
export function getSimultaneousMoves(move: MoveFunction): readonly MoveFunction[] {
  return simultaneousMoves.get(move) ?? []
}

export function declareSimultaneous(move: MoveFunction, moves: MoveFunction[]): MoveFunction {
  simultaneousMoves.set(move, moves)
  return move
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
