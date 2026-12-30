import { Formations, MoveTraits, Turns } from '../../enums'
import { drift, coupleAt, placeInRing, placeOf } from '../core/floor'
import { orbit, travel, wait } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { turnWith } from '../partner/turnWith'
import { clapInTime } from '../theatrical/clapInTime'
import { performParts } from '../core/cast'
import { inParts } from '../core/parts'
import { headingInRing } from './couplesInRing'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

const NUM_COUPLES = 6
/** How far from the middle of the set the inside ring stands, in full-size pixels */
export const INNER_RADIUS = 115
const OUTER_RADIUS = 206
const [SETTING_OFF_BEATS, AROUND_BEATS, CHANGING_BEATS] = [2, 10, 4]
const SETTING_OFF_DEGREES = 50

/**
 * The leads stand in a small ring with their backs to the centre and clap, while the follows dance around them
 * clockwise. Partners change places by both hands, and the leads dance around the follows. Then everyone goes home.
 */
export const stackUp = (): Promise<void> =>
  inParts('Stack-Up', async (part) => {
    const couples = Array.from({ length: NUM_COUPLES }, (_, i) => coupleAt(i + 1))
    const middle = positionManager.setCenter
    // Partners stay on the line through the follow's place
    const headings = new Map(couples.flatMap(({ lead, follow }) => {
      const heading = headingInRing(follow)
      return [[lead, heading], [follow, heading]] as [Dancer, number][]
    }))
    const inside = (dancer: Dancer) => placeInRing({ middle, radius: INNER_RADIUS }, headings.get(dancer)!)
    const outside = (dancer: Dancer) => placeInRing({ middle, radius: OUTER_RADIUS }, headings.get(dancer)!)

    const danceAround = (dancers: Dancer[], clapping: Dancer[]): Promise<void> => inParts('', async (part) => {
      const plans = dancers.map((dancer) => {
        const heading = headings.get(dancer)!
        const ring = { middle, radius: OUTER_RADIUS }
        const setOff = placeInRing(ring, heading + SETTING_OFF_DEGREES)
        const halfWay = placeInRing({ middle, radius: OUTER_RADIUS + 15 }, heading + SETTING_OFF_DEGREES / 2)
        const setsOff = travel([halfWay, setOff], {
          beats: SETTING_OFF_BEATS,
          endFacing: heading + SETTING_OFF_DEGREES + 90,
        })
        const around = orbit(middle, Turns.RIGHT, 360 - SETTING_OFF_DEGREES, {
          beats: AROUND_BEATS,
          endFacing: heading + 180,
        })
        return { dancer, setsOff, around }
      })
      await part('setOff', () => performParts([
        ...plans.map(({ dancer, setsOff }): [Dancer, Action[]] => [dancer, [setsOff]]),
        ...clapping.map((dancer): [Dancer, Action[]] => [
          dancer,
          [drift([inside(dancer)], headings.get(dancer)!, SETTING_OFF_BEATS)],
        ]),
      ]))
      const around = new Map(plans.map((plan) => [plan.dancer, plan.around]))
      await part('goAround', () => perform((dancer) => [around.get(dancer) ?? wait(AROUND_BEATS)], {
        title: '',
        alongside: clapInTime(clapping, AROUND_BEATS),
      }))
    })
    const [leads, follows] = [couples.map(({ lead }) => lead), couples.map(({ follow }) => follow)]

    await part('followsDanceAround', () => danceAround(follows, leads))
    await part('changePlacesWithPartner', () => performParts(couples.flatMap(({ lead, follow }): [Dancer, Action[]][] => {
      const [leadEnd, followEnd] = [outside(lead), inside(follow)]
      const options = { beats: CHANGING_BEATS, degrees: 180 }
      return [
        [lead, [turnWith(lead, follow, Turns.RIGHT, { ...options, endAt: leadEnd, otherEndAt: followEnd })]],
        [follow, [turnWith(follow, lead, Turns.RIGHT, { ...options, endAt: followEnd, otherEndAt: leadEnd })]],
      ]
    })))
    await part('leadsDanceAround', () => danceAround(leads, follows))
    // The leads are outside, so they go first
    const goHome = (dancer: Dancer, beats: number) => drift([placeOf(dancer)], placeOf(dancer).rotation, beats)
    await part('goHome', () => performParts([
      ...leads.map((dancer): [Dancer, Action[]] => [dancer, [goHome(dancer, CHANGING_BEATS - 1)]]),
      ...follows.map((dancer): [Dancer, Action[]] => [dancer, [wait(1), goHome(dancer, CHANGING_BEATS - 1)]]),
    ]))
  })

declareTraits([stackUp], MoveTraits.SPINS)
declareFormation([stackUp], Formations.SIX_COUPLE_RING)
