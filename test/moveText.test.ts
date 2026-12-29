import { describe, expect, it } from 'vitest'
import './helpers/danceFloor'
import { getMoveText } from '../src/explorer/moveText'
import { moveCategories } from '../src/moveCatalog'

const names = Object.values(moveCategories).flat().map(({ name }) => name)

describe('the text of a move', () => {
  it.each(names)('finds the source of %s', (name) => {
    const text = getMoveText(name)
    expect(text?.path).toMatch(/^src\/moves\/.+\.ts$/)
    expect(text?.source).toContain(name.replace(/\(.*\)$/, ''))
  })

  it('describes a move with its own comment', () => {
    expect(getMoveText('fourSevens')?.description).toEqual([
      'Sidestep past your partner and back, twice, without any threes in between',
    ])
  })

  it('describes a variant with what all of them do first', () => {
    const [general, ...rest] = getMoveText('firstTopsRingsOfThree')!.description
    expect(general).toContain('figure of eight around the opposite couple')
    expect(rest).toEqual(['For two couples facing each other'])
  })

  it('describes a move without a comment by what it is made with', () => {
    expect(getMoveText('topsCircleBackToBack')?.description).toEqual([
      'Side by side, two couples circle clockwise around each other back to back, without turning',
    ])
  })

  it('has nothing to say about a move without any comments', () => {
    expect(getMoveText('advanceAndRetire')?.description).toEqual([])
  })

  it('describes a variant with a comment of its own after the shared one', () => {
    const [general, own] = getMoveText('leadsInnerQuarterCircleLeftEndHome')!.description
    expect(general).toContain('a quarter of the way around a small ring')
    expect(own).toContain('Finish back out')
  })
})
