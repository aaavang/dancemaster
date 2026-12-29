import { describe, expect, it } from 'vitest'
import { collectWarnings, setUpDance } from '../helpers/danceFloor'
import * as M from '../../src/moves'
import { Formations } from '../../src/enums'
import type { Formation, MoveFunction } from '../../src/types'

/** On a slow computer, some of the steps in a turn are over before the next frame */
const LONG_FRAME_MS = 50

describe('turns with only a few frames', () => {
  it.each<[string, MoveFunction, Formation]>([
    ['backToBack', M.backToBack, Formations.EIGHT_HAND_SQUARE],
    ['doubleQuarterChain', M.doubleQuarterChain, Formations.EIGHT_HAND_SQUARE],
    ['returnChain', M.returnChain, Formations.EIGHT_HAND_SQUARE],
    ['skipAcross', M.skipAcross, Formations.EIGHT_HAND_SQUARE],
    ['firstTopsAdvanceThroughCentre', M.firstTopsAdvanceThroughCentre, Formations.TWO_FACING_TWO],
    ['firstLeadTurnsLastFollowByTheRight', M.firstLeadTurnsLastFollowByTheRight, Formations.FIVE_COUPLE_LINES],
    ['firstLeadSwingsLastFollow', M.firstLeadSwingsLastFollow, Formations.FIVE_COUPLE_LINES],
    ['leftsSwingWithCenter', M.leftsSwingWithCenter, Formations.THREE_FACING_THREE],
    ['flirtation', M.flirtation, Formations.SIX_COUPLE_RING],
    ['topsArchArms', M.topsArchArms, Formations.EIGHT_COUPLE_RING],
  ])('cause no warnings in %s', async (_, move, formation) => {
    const warnings = await collectWarnings(setUpDance(formation), [move, move], LONG_FRAME_MS)
    expect(warnings).toEqual([])
  })
})
