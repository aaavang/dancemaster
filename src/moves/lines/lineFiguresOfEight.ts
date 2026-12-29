import { Formations, MoveTraits } from '../../enums'
import { travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, floorPoint, placeOf } from '../core/floor'
import { LINE_DISTANCE, lineSpacing } from '../core/places'
import { FigureOfEightPlaces, figureOfEightPath } from './figureOfEightPath'
import type { Action } from '../core/actions'
import type { FigureOfEightPlace } from './figureOfEightPath'
import type { Dancer } from '../../types'

const LOOP_WIDTH = 50
const NUM_BEATS = 16
// In full-size pixels: how far partners holding hands are from the line between them, and couples from the middle
const HOLDING_HANDS_DISTANCE = 41
const COUPLES_LOOP_WIDTH = 100
const COUPLES_LOOP_LENGTH = 205
const COMING_TOGETHER_BEATS = 1.5

const { MIDDLE, FIRST, LAST } = FigureOfEightPlaces

/** Each line of three dances a figure of eight. The second follow starts around the third, and the second lead around the first. */
export const lineFiguresOfEight = (): Promise<void> => {
  const [first, second, third] = [coupleAt(1), coupleAt(2), coupleAt(3)]
  // The first couple are on the right as seen on screen, and the leads are in the bottom line
  const dance = (dancer: Dancer, place: FigureOfEightPlace, side: 1 | -1): [Dancer, Action[]] => {
    const points = figureOfEightPath(place).map(({ along, right }) =>
      floorPoint(side * along * lineSpacing(3), side * (LINE_DISTANCE + right * LOOP_WIDTH)),
    )
    return [dancer, [travel(points, { beats: NUM_BEATS, endFacing: placeOf(dancer).rotation, sameTimeEach: true })]]
  }
  return performParts([
    dance(first.lead, FIRST, 1), dance(second.lead, MIDDLE, 1), dance(third.lead, LAST, 1),
    dance(first.follow, LAST, -1), dance(second.follow, MIDDLE, -1), dance(third.follow, FIRST, -1),
  ], { title: 'Figure of Eight' })
}

/** Three couples dance the same figure of eight as the leads did, with partners holding both hands */
export const couplesFigureOfEight = (): Promise<void> => {
  const dance = (couple: ReturnType<typeof coupleAt>, place: FigureOfEightPlace): [Dancer, Action[]][] => {
    const path = figureOfEightPath(place)
    return ([[couple.lead, 1], [couple.follow, -1]] as const).map(([dancer, side]) => {
      const points = path.map(({ along, right, beat }) => {
        const together = Math.min(1, Math.min(beat, NUM_BEATS - beat) / COMING_TOGETHER_BEATS)
        const fromPartner = LINE_DISTANCE + (HOLDING_HANDS_DISTANCE - LINE_DISTANCE) * together
        const length = lineSpacing(3) + (COUPLES_LOOP_LENGTH - lineSpacing(3)) * together
        return floorPoint(along * length, right * COUPLES_LOOP_WIDTH + side * fromPartner)
      })
      return [dancer, [travel(points, { beats: NUM_BEATS, keepFacing: true, sameTimeEach: true })]]
    })
  }
  return performParts([...dance(coupleAt(1), FIRST), ...dance(coupleAt(2), MIDDLE), ...dance(coupleAt(3), LAST)], {
    title: 'Double Figure of Eight',
  })
}

declareTraits([lineFiguresOfEight], MoveTraits.SPINS)
declareFormation([lineFiguresOfEight, couplesFigureOfEight], Formations.THREE_COUPLE_LINES)
