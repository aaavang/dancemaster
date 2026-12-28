import { describe, it, expect, beforeEach } from 'vitest'
import {
  getInnerCirclePosition,
  positionManager,
  INNER_CIRCLE_OFFSET,
} from '../../src/moves/utils'
import { Formations, Positions, Directions } from '../../src/enums'
import { Dancer } from '../../src/dancer'

function mockArrow(degrees: number): HTMLDivElement {
  const el = document.createElement('div')
  el.style.transform = `rotate(${degrees}deg)`
  return el
}

function mockDancer(overrides: Partial<Dancer>): Dancer {
  const dancer = Object.create(Dancer.prototype) as Dancer
  Object.assign(dancer, {
    name: 'Test',
    color: 'red',
    elem: document.createElement('div'),
    role: Positions.FIRST_TOP_LEAD,
    targetId: '#first-top-lead',
    arrowId: '#arrow-first-top-lead',
    arrowElem: mockArrow(0),
    position: { x: 0, y: 0, rotation: 0 },
    currentNamedPosition: Positions.FIRST_TOP_LEAD,
    group: 'TOP',
    currentPose: { x: 0, y: 0, rotation: 0 },
    facingPartner: false,
    turnedAround: false,
    ...overrides,
  })
  return dancer
}

describe('Dancer.normalizeRotation', () => {
  it('normalizes and updates arrowElem and currentPose', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(90) })
    dancer.normalizeRotation()
    expect(dancer.currentPose.rotation).toBe(90)
    expect(dancer.arrowElem.style.transform).toBe('rotate(90deg)')
  })

  it('normalizes negative rotation', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(-90) })
    dancer.normalizeRotation()
    expect(dancer.currentPose.rotation).toBe(270)
  })

  it('normalizes rotation > 360', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(450) })
    dancer.normalizeRotation()
    expect(dancer.currentPose.rotation).toBe(90)
  })

  it('keeps a heading that is only off by a rounding error', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(134.99999999999997) })
    dancer.normalizeRotation()
    expect(dancer.currentPose.rotation).toBe(135)
  })

  it('returns 0 for rotate(0deg)', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(0) })
    dancer.normalizeRotation()
    expect(dancer.currentPose.rotation).toBe(0)
  })
})

describe('Dancer.getFacingDirection', () => {
  it('rotation 0 → DOWN', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(0) })
    expect(dancer.getFacingDirection()).toBe(Directions.DOWN)
  })

  it('rotation 90 → LEFT', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(90) })
    expect(dancer.getFacingDirection()).toBe(Directions.LEFT)
  })

  it('rotation 180 → UP', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(180) })
    expect(dancer.getFacingDirection()).toBe(Directions.UP)
  })

  it('rotation 270 → RIGHT', () => {
    const dancer = mockDancer({ arrowElem: mockArrow(270) })
    expect(dancer.getFacingDirection()).toBe(Directions.RIGHT)
  })
})

describe('getInnerCirclePosition', () => {
  beforeEach(() => {
    // getInnerCirclePosition uses the module-level singleton positionManager
    positionManager.recalculate(1000, 800)
  })

  it('TOP group: y offset +100 * scaleFactor', () => {
    const sf = positionManager.scaleFactor
    const normal = positionManager.get(Formations.EIGHT_HAND_SQUARE, Positions.FIRST_TOP_LEAD)
    const inner = getInnerCirclePosition(Formations.EIGHT_HAND_SQUARE, Positions.FIRST_TOP_LEAD)
    expect(inner).toEqual({ x: normal.x, y: normal.y + INNER_CIRCLE_OFFSET * sf })
  })

  it('BOTTOM group: y offset -100 * scaleFactor', () => {
    const sf = positionManager.scaleFactor
    const normal = positionManager.get(Formations.EIGHT_HAND_SQUARE, Positions.SECOND_TOP_LEAD)
    const inner = getInnerCirclePosition(Formations.EIGHT_HAND_SQUARE, Positions.SECOND_TOP_LEAD)
    expect(inner).toEqual({ x: normal.x, y: normal.y - INNER_CIRCLE_OFFSET * sf })
  })

  it('1st SIDE group: x offset -100 * scaleFactor', () => {
    const sf = positionManager.scaleFactor
    const normal = positionManager.get(Formations.EIGHT_HAND_SQUARE, Positions.FIRST_SIDE_LEAD)
    const inner = getInnerCirclePosition(Formations.EIGHT_HAND_SQUARE, Positions.FIRST_SIDE_LEAD)
    expect(inner).toEqual({ x: normal.x - INNER_CIRCLE_OFFSET * sf, y: normal.y })
  })

  it('2nd SIDE group: x offset +100 * scaleFactor', () => {
    const sf = positionManager.scaleFactor
    const normal = positionManager.get(Formations.EIGHT_HAND_SQUARE, Positions.SECOND_SIDE_LEAD)
    const inner = getInnerCirclePosition(Formations.EIGHT_HAND_SQUARE, Positions.SECOND_SIDE_LEAD)
    expect(inner).toEqual({ x: normal.x + INNER_CIRCLE_OFFSET * sf, y: normal.y })
  })
})
