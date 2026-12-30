import { Couples, Formations, MoveTraits, Turns } from '../../enums'
import { swingAlong, travel, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, drift, placeOf } from '../core/floor'
import { inParts } from '../core/parts'
import { titleFor } from '../core/title'
import { headingBetween } from '../core/turn'
import { middleOf, viewOf } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Group } from '../core/title'
import type { Point } from '../../types'

// Where the two couples meet, in full-size pixels from the middle of the set
const ARCH_OUT = 30
const OTHERS_OUT = 65
/** Half the space between the dancers who make the arch, and between the ones who go through it */
const ARCH_WIDTH = 82
const OTHERS_WIDTH = 41

/** The numbers of the couples who dance together. The first one makes the first arch. */
const NUMBERS: Record<Group, readonly [number, number]> = {
  [Couples.TOPS]: [1, 2],
  [Couples.SIDES]: [3, 4],
  [Couples.NEXT_TOPS]: [5, 6],
  [Couples.NEXT_SIDES]: [7, 8],
}

const between = (a: Point, b: Point, progress: number): Point => ({
  x: a.x + (b.x - a.x) * progress,
  y: a.y + (b.y - a.y) * progress,
})

/**
 * Both couples turn into the middle. The one on the first place makes an arch and lets the other follow through, turns
 * half way around, and lets the other lead through. Then they turn into each other's places.
 */
const passUnderTheArch = ([archPlace, otherPlace]: readonly [number, number]): Promise<void> => inParts('', async (part) => {
  const [arch, other] = [coupleAt(archPlace), coupleAt(otherPlace)]
  // Everything is measured from the middle towards the arch couple's place, and across to their follow's side
  const { at } = viewOf(arch)
  const [archHome, otherHome] = [middleOf(arch), middleOf(other)]
  const [archMiddle, otherMiddle] = [at(ARCH_OUT, 0), at(-OTHERS_OUT, 0)]

  const turnIn = (start: Point, middle: Point, endAt: Point): Action[] => [
    swingAlong((progress) => between(start, middle, progress), Turns.RIGHT, {
      beats: 4,
      fullTurns: 1,
      endAt,
      endFacing: headingBetween(start, middle),
    }),
  ]
  await part('turnIntoTheMiddle', () => performParts([
    [arch.lead, turnIn(archHome, archMiddle, at(ARCH_OUT, -ARCH_WIDTH))],
    [arch.follow, turnIn(archHome, archMiddle, at(ARCH_OUT, ARCH_WIDTH))],
    [other.lead, turnIn(otherHome, otherMiddle, at(-OTHERS_OUT, OTHERS_WIDTH))],
    [other.follow, turnIn(otherHome, otherMiddle, at(-OTHERS_OUT, -OTHERS_WIDTH))],
  ]))

  const [inward, outward] = [headingBetween(archHome, archMiddle), headingBetween(archMiddle, archHome)]
  const turnHalfway = (endAt: Point): Action[] => [
    wait(2.5),
    swingAlong(() => archMiddle, Turns.RIGHT, { beats: 3, fullTurns: 0, endAt, endFacing: inward }),
    wait(2.5),
  ]
  await part('goUnderTheArch', () => performParts([
    [arch.lead, turnHalfway(at(ARCH_OUT, ARCH_WIDTH))],
    [arch.follow, turnHalfway(at(ARCH_OUT, -ARCH_WIDTH))],
    [other.follow, [
      travel([at(-15, -10), at(ARCH_OUT, 0), at(ARCH_OUT + 160, 0)], { beats: 3.5, endFacing: inward }),
      wait(4.5),
    ]],
    [other.lead, [
      drift([at(-105, 45)], outward, 1.5),
      drift([at(-100, 0)], outward, 2),
      wait(1.5),
      travel([at(ARCH_OUT, 0), at(ARCH_OUT + 78, 0)], { beats: 3, endFacing: outward }),
    ]],
  ]))

  // The couple who went through are one behind the other, so half way between them is where they turn
  const turnOut = (start: Point, end: Point, fullTurns: number, endAt: Point): Action[] => [
    swingAlong((progress) => between(start, end, progress), Turns.RIGHT, {
      beats: 4,
      fullTurns,
      endAt,
      endFacing: headingBetween(end, at(0, 0)),
    }),
  ]
  const placesOf = ({ lead, follow }: typeof arch) => [placeOf(lead), placeOf(follow)]
  const [archEnds, otherEnds] = [placesOf(other), placesOf(arch)]
  const throughMiddle = at(ARCH_OUT + 119, 0)
  await part('turnIntoEachOthersPlaces', () => performParts([
    [arch.lead, turnOut(archMiddle, otherHome, 1, archEnds[0])],
    [arch.follow, turnOut(archMiddle, otherHome, 1, archEnds[1])],
    [other.lead, turnOut(throughMiddle, archHome, 0, otherEnds[0])],
    [other.follow, turnOut(throughMiddle, archHome, 0, otherEnds[1])],
  ]))
})

/** Two couples change places through an arch, and come back the same way with the other couple making the arch */
const archArms = (couples: Group): Promise<void> =>
  inParts(titleFor(couples, 'Arch Arms'), async (part) => {
    await part('changePlacesThroughTheArch', () => passUnderTheArch(NUMBERS[couples]))
    await part('comeBackThroughTheArch', () => passUnderTheArch(NUMBERS[couples]))
  })

export const topsArchArms = (): Promise<void> => archArms(Couples.TOPS)
export const sidesArchArms = (): Promise<void> => archArms(Couples.SIDES)
export const nextTopsArchArms = (): Promise<void> => archArms(Couples.NEXT_TOPS)
export const nextSidesArchArms = (): Promise<void> => archArms(Couples.NEXT_SIDES)

const ALL = [topsArchArms, sidesArchArms, nextTopsArchArms, nextSidesArchArms]
declareTraits(ALL, MoveTraits.SPINS)
declareFormation(ALL, Formations.EIGHT_COUPLE_RING)
