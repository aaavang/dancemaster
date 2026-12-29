import { describe, expect, it } from 'vitest'
import './helpers/danceFloor'
import { getBookQuotes, getQuotedMoves } from '../src/explorer/bookQuotes'
import { getMoveText } from '../src/explorer/moveText'
import { moveCategories } from '../src/moveCatalog'

const names = Object.values(moveCategories).flat().map(({ name }) => name)

describe('what there is to read about a move', () => {
  it('only quotes the book on moves that exist', () => {
    expect(getQuotedMoves().filter((name) => !names.includes(name))).toEqual([])
  })

  it.each(names)('says what %s is, in the words of the book or our own', (name) => {
    expect([...getBookQuotes(name), ...(getMoveText(name)?.description ?? [])]).not.toEqual([])
  })

  it('says where in the book a quotation is from', () => {
    expect(getBookQuotes('stepAndTurnOnTheLeft').at(-1)).toEqual({
      text: 'Repeat the movement with left-hand partner, giving left hand to return to place.',
      dance: 'Harvest-Time Jig',
      section: 'Step and Turn',
      page: 17,
    })
  })

  it('gives what a quotation refers to first', () => {
    expect(getBookQuotes('leftWheel').map(({ section }) => section)).toEqual(['Right Wheel', 'Left Wheel'])
  })

  it('has no quotation for a move that is not in the book', () => {
    expect(getBookQuotes('pullByPartner')).toEqual([])
  })
})
