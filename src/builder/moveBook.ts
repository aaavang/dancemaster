import { MoveTraits } from '../enums'
import { headerManager } from '../header'
import { moveCategories } from '../moveCatalog'
import {
  canBeDancedIn, declareFormation, defineMove, getDanceMaster, getMoveFormations, getMoveTraits, inParts, partsOfThis,
} from '../moves'
import type { Formation, MoveFunction } from '../types'
import type { Made, Step } from './made'

/** The moves everybody has. Mingling and the like aren't moves in a dance, and may never end. */
export const everyonesMoves: ReadonlyMap<string, MoveFunction> = new Map(
  Object.values(moveCategories).flat()
    .filter(({ func }) => !getMoveTraits(func).has(MoveTraits.UNCHECKED))
    .map(({ name, func }) => [name, func]),
)

/** Where you can dance all of them. Undefined if that's everywhere. */
function findSharedFormations(moves: readonly MoveFunction[]): Formation[] | undefined {
  const lists = moves.flatMap((move) => { const only = getMoveFormations(move); return only ? [only] : [] })
  return lists.length > 0 ? lists.reduce((shared, list) => shared.filter((formation) => list.includes(formation))) : undefined
}

/** A move that can go wherever all of these can */
function makeFrom(parts: readonly MoveFunction[], move: MoveFunction): MoveFunction {
  const formations = findSharedFormations(parts)
  if (formations) declareFormation([move], ...formations)
  return move
}

/** Unlike in `simultaneously`, these can be made of others, and one can go on for longer than the rest */
const together = (moves: readonly MoveFunction[]): MoveFunction => {
  const name = moves.map((move) => move.name).join(' + ')
  const dance = () => headerManager.keepTitle(name, async () => {
    const part = partsOfThis({ atTheSameTime: true })
    await Promise.all(moves.map((move) => part(move)))
  })
  return makeFrom(moves, defineMove(name, dance, ...moves.flatMap((move) => [...getMoveTraits(move)])))
}

/** Every move there is, by name: the ones everybody has, and the ones you made */
export class MoveBook {
  private readonly alone = new Map<string, MoveFunction | undefined>()
  private readonly alongside = new Map<string, MoveFunction | undefined>()

  constructor(readonly made: ReadonlyMap<string, Made>) {}

  /** Undefined if there's no such move, or if it's made of something that isn't there */
  find(name: string): MoveFunction | undefined {
    return this.lookUp(name, true)
  }

  /** Undefined if any of its moves isn't there, or can't be danced in this formation */
  findStep(step: Step, formation: Formation): MoveFunction | undefined {
    const move = this.makeStep(step, step.length === 1)
    return move && canBeDancedIn(move, formation) ? move : undefined
  }

  /** Everything that's danced at the same time is watched as one move, so then the parts can't be watched one by one */
  private makeStep(step: Step, isAlone: boolean): MoveFunction | undefined {
    const moves = step.flatMap((name) => this.lookUp(name, isAlone) ?? [])
    if (moves.length < step.length) return undefined
    return moves.length === 1 ? moves[0] : together(moves)
  }

  private lookUp(name: string, isAlone: boolean): MoveFunction | undefined {
    const known = everyonesMoves.get(name)
    if (known) return known
    const cache = isAlone ? this.alone : this.alongside
    if (cache.has(name)) return cache.get(name)
    // So a move that is somehow in itself isn't there, instead of going on forever
    cache.set(name, undefined)
    const made = this.made.get(name)
    if (made) cache.set(name, this.make(made, isAlone))
    return cache.get(name)
  }

  private make({ name, figures }: Made, isAlone: boolean): MoveFunction | undefined {
    const steps = figures.flatMap((figure) => figure.steps)
    const parts = steps.flatMap((step) => this.makeStep(step, isAlone && step.length === 1) ?? [])
    if (parts.length < steps.length) return undefined
    if (!isAlone) {
      // It may well go around more than once in all
      const traits = parts.flatMap((part) => [...getMoveTraits(part)])
      const dance = () => inParts(name, async (part) => { for (const move of parts) await part(move) })
      return makeFrom(parts, defineMove(name, dance, MoveTraits.SPINS, ...traits))
    }
    const dance = () => {
      const danceMaster = getDanceMaster()
      const label = danceMaster.latestMove
      return inParts(name, async (part) => {
        for (const [i, move] of parts.entries()) {
          await part(move.name, () => danceMaster.performMove(move, `${label} #${i + 1}`))
        }
      })
    }
    return makeFrom(parts, defineMove(name, dance, MoveTraits.CHECKED_IN_PARTS))
  }
}
