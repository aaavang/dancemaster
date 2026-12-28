import type { MoveFunction, MoveTrait } from '../../types'

const moveTraits = new WeakMap<MoveFunction, ReadonlySet<MoveTrait>>()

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
