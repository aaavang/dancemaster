import { describe, expect, it } from 'vitest'
import './helpers/danceFloor'
import { getDanceUses } from '../src/explorer/danceUses'

describe('the dances a move is in', () => {
  it('finds a move of its own, with the figure', () => {
    expect(getDanceUses('firstTopsCircleAndCross')).toEqual([
      { dance: 'High-Cauled Cap', figures: [{ name: 'Circle and Cross', within: [] }] },
    ])
  })

  it('finds a move that is danced at the same time as another', () => {
    expect(getDanceUses('leadsSidestepOneWayLeft')).toContainEqual(
      { dance: 'Walls of Limerick', figures: [{ name: 'Dance with Opposite', within: [] }] },
    )
  })

  it('finds a move that is only part of another one', () => {
    expect(getDanceUses('leadsPassOnToTheLeft')).toEqual([
      { dance: 'Eight-Hand Reel', figures: [{ name: 'Skip Across', within: ['skipAcross'] }] },
    ])
  })

  it('finds every figure, whether it is a move of its own there or not', () => {
    expect(getDanceUses('topsDanceAround')).toContainEqual({
      dance: 'High-Cauled Cap',
      figures: [
        { name: 'Circle and Cross', within: ['firstTopsCircleAndCross', 'secondTopsCircleAndCross'] },
        { name: "Ladies' Chain", within: [] },
      ],
    })
  })

  it('has a name for every figure', () => {
    for (const { figures } of getDanceUses('advanceAndRetire')) {
      for (const { name } of figures) expect(name).not.toBe('')
    }
  })

  it('is not confused by a helper in another move with the same name', () => {
    expect(getDanceUses('turnPartnerIntoPlace').map(({ dance }) => dance)).not.toContain('Eight-Hand Jig')
  })

  it('finds nothing for a move that no dance has', () => {
    expect(getDanceUses('mingle')).toEqual([])
  })
})
