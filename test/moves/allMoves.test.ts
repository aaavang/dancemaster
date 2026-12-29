import { describe, it, expect } from 'vitest'
import { collectWarnings, setUpDance } from '../helpers/danceFloor'
import { Formations, MoveTraits } from '../../src/enums'
import { moveCategories } from '../../src/moveCatalog'
import { getMoveFormation, getMoveTraits } from '../../src/moves'

const moves = Object.values(moveCategories).flat().filter(({ func }) => !getMoveTraits(func).has(MoveTraits.UNCHECKED))

describe('every move can be danced twice from home without choreography warnings', () => {
  it.each(moves)('$name', async ({ func }) => {
    expect(await collectWarnings(setUpDance(getMoveFormation(func) ?? Formations.EIGHT_HAND_SQUARE), [func, func])).toEqual([])
  }, 30000)
})
