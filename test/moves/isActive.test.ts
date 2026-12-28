import { describe, it, expect } from 'vitest'
import { setUpDance } from '../helpers/danceFloor'
import { Couples, Formations, Positions, Role } from '../../src/enums'
import { isActive } from '../../src/moves'
import type { Formation, Position, WhosActive } from '../../src/types'

const whoIs = (formation: Formation, whosActive: WhosActive) =>
  Object.values(setUpDance(formation).state.dancers)
    .filter((dancer) => isActive(dancer, whosActive))
    .map(({ role }) => role)
    .sort()

describe('isActive', () => {
  it.each<[string, WhosActive, Position[]]>([
    ['the top couples', Couples.TOPS, [
      Positions.FIRST_TOP_FOLLOW, Positions.FIRST_TOP_LEAD, Positions.SECOND_TOP_FOLLOW, Positions.SECOND_TOP_LEAD,
    ]],
    ['one couple', Couples.FIRST_SIDES, [Positions.FIRST_SIDE_FOLLOW, Positions.FIRST_SIDE_LEAD]],
    ['one dancer', Positions.SECOND_TOP_LEAD, [Positions.SECOND_TOP_LEAD]],
    ['the follows of the side couples', [Couples.SIDES, Role.FOLLOW], [
      Positions.FIRST_SIDE_FOLLOW, Positions.SECOND_SIDE_FOLLOW,
    ]],
  ])('picks %s', (_, whosActive, expected) => {
    expect(whoIs(Formations.EIGHT_HAND_SQUARE, whosActive)).toEqual(expected)
  })

  it('counts both couples as tops when there are only two', () => {
    expect(whoIs(Formations.TWO_FACING_TWO, Couples.TOPS)).toHaveLength(4)
    expect(whoIs(Formations.TWO_FACING_TWO, Couples.SIDES)).toHaveLength(0)
  })
})
