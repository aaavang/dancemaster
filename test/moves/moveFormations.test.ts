import { describe, it, expect } from 'vitest'
import { collectWarnings, setUpDance } from '../helpers/danceFloor'
import { Formations, MoveTraits } from '../../src/enums'
import { moveCategories } from '../../src/moveCatalog'
import { getMoveFormations, getMoveTraits, isActive } from '../../src/moves'

const moves = Object.values(moveCategories).flat().filter(({ func }) => !getMoveTraits(func).has(MoveTraits.UNCHECKED))
// allMoves.test.ts dances the first one
const others = moves.flatMap(({ name, func }) =>
  (getMoveFormations(func) ?? Object.values(Formations)).slice(1).map((formation) => ({ name, func, formation })))

describe('every move can be danced in its other formations too, without choreography warnings', () => {
  it.each(others)('$name in $formation', async ({ func, formation }) => {
    expect(await collectWarnings(setUpDance(formation), [func])).toEqual([])
  }, 30000)
})

describe('moves for some of the couples are only for formations that have those couples', () => {
  const named = moves.filter(({ name }) => /^(tops|sides|top|side|(first|second)(Top|Side)s?)(?=[A-Z])/.test(name))

  it.each(named)('$name', ({ name, func }) => {
    const couples = /^(top|firstTop|secondTop)/.test(name) ? 'TOPS' : 'SIDES'
    for (const formation of getMoveFormations(func) ?? Object.values(Formations)) {
      const dancers = Object.values(setUpDance(formation).state.dancers)
      expect(dancers.some((dancer) => isActive(dancer, couples)), formation).toBe(true)
    }
  })
})
