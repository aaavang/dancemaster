import { Formations, Turns } from '../../enums'
import { face, together, travel, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation } from '../core/defineMove'
import { coupleAt, drift, floorPoint, placeOf } from '../core/floor'
import { PLACES, NUMBERED_COUPLES } from '../core/places'
import { getDanceMaster } from '../core/registry'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

// How far partners are from the line down the middle, in full-size pixels
const MAKING_ARCH = 134
const GOING_UNDER = 38.5
const IN_BETWEEN = 86

const [LOOKING_LEFT, LOOKING_RIGHT] = [90, 270]

interface WavesTiming {
  /** For two couples to change places */
  beatsPerWave: number
  /** To face your partner in your own place again */
  beatsToFinish: number
}

/**
 * Couples go up and down the lines by changing places with everyone they meet, making an arch and going under one in
 * turn. The first couple go down first. Everyone else goes up until they get to the top, turns and follows them down,
 * and turns again at the bottom. They stop when they are back in their places.
 */
const waves = ({ beatsPerWave, beatsToFinish }: WavesTiming): Promise<void> => {
  const { formation, dancers } = getDanceMaster().state
  const numCouples = Object.keys(dancers).length / 2
  const placeX = (number: number) => PLACES[formation][NUMBERED_COUPLES[number - 1][0]]!.x
  const [lookingDown, lookingUp] =
    placeX(numCouples) > placeX(1) ? [LOOKING_RIGHT, LOOKING_LEFT] : [LOOKING_LEFT, LOOKING_RIGHT]

  const danceWaves = (dancer: Dancer, couple: number, side: 1 | -1): Action[] => {
    const at = (x: number, fromMiddle: number) => floorPoint(x, side * fromMiddle)
    // Turn in towards your partner. Leads are below the middle, as seen on screen.
    const turnAbout = (heading: number) =>
      face(heading, {
        beats: Math.min(2, beatsPerWave),
        aboutTurn: (heading === LOOKING_RIGHT) === (side === 1) ? Turns.RIGHT : Turns.LEFT,
      })
    /** Change places with the couple in the next place, in the wave with this number */
    const pass = (from: number, to: number, wave: number): Action => {
      const isGoingDown = to > from
      const makesArch = (wave % 2 === 1) === isGoingDown
      const [x, nextX] = [placeX(from), placeX(to)]
      return together(
        [travel([at((x + nextX) / 2, makesArch ? MAKING_ARCH : GOING_UNDER), at(nextX, IN_BETWEEN)], {
          beats: beatsPerWave,
          keepFacing: true,
        })],
        [face(isGoingDown ? lookingDown : lookingUp, { beats: 1 })],
      )
    }

    const actions: Action[] = []
    if (couple > 1) {
      // The first couple get here in this wave
      const firstWave = couple - 1
      if (couple > 2) actions.push(wait((firstWave - 1) * beatsPerWave))
      for (let i = 0; i < couple - 1; i++) actions.push(pass(couple - i, couple - i - 1, firstWave + i))
      actions.push(turnAbout(lookingDown), wait(beatsPerWave - Math.min(2, beatsPerWave)))
    }
    const firstDown = 2 * couple - 1
    for (let i = 0; i < numCouples - 1; i++) actions.push(pass(i + 1, i + 2, firstDown + i))
    if (couple < numCouples) {
      actions.push(turnAbout(lookingUp), wait(beatsPerWave - Math.min(2, beatsPerWave)))
      const firstUp = firstDown + numCouples
      for (let i = 0; i < numCouples - couple; i++) actions.push(pass(numCouples - i, numCouples - i - 1, firstUp + i))
    }
    const home = placeOf(dancer)
    return [...actions, drift([home], home.rotation, beatsToFinish)]
  }

  return performParts(
    Array.from({ length: numCouples }, (_, i) => i + 1).flatMap((number): [Dancer, Action[]][] => {
      const { lead, follow } = coupleAt(number)
      return [[lead, danceWaves(lead, number, 1)], [follow, danceWaves(follow, number, -1)]]
    }),
    { title: 'The Waves' },
  )
}

/** In 8 bars, for three couples */
export const wavesOfThreeCouples = (): Promise<void> => waves({ beatsPerWave: 2.5, beatsToFinish: 1 })
/** In 32 bars, for six couples */
export const wavesOfTory = (): Promise<void> => waves({ beatsPerWave: 4, beatsToFinish: 4 })

declareFormation([wavesOfThreeCouples], Formations.THREE_COUPLE_LINES)
declareFormation([wavesOfTory], Formations.SIX_COUPLE_LINES)
