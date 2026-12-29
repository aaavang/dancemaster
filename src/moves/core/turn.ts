import anime from 'animejs'
import { BEATS, EndFacing, Positions, Turns } from '../../enums'
import { danceMonitor } from '../../danceMonitor'
import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import type {
  Dancer,
  DanceMasterState,
  EndFacingType,
  LeftOrRight,
  Point,
  Position,
  Turn,
} from '../../types'

/**
 * Every rotation in the app goes through this file.
 *
 * Headings are absolute screen angles: 0 = down, 90 = left, 180 = up, 270 = right.
 * Turns are from the dancer's point of view, so Turns.RIGHT is clockwise seen from above.
 */

interface TurnOptions {
  beats: number
  /** Set when a turn of 360 degrees or more is the point of the move */
  fullTurn?: boolean
  /** When to start, counted from the beginning of the animation. Defaults to when the turn before it ends. */
  startBeat?: number
}

/** Turn a known amount: { turn: Turns.LEFT, degrees: 90 } */
export interface TurnBy extends TurnOptions {
  turn: LeftOrRight
  degrees: number
}

/** Turn until facing a heading: { to: 180, turn: Turns.SHORTEST } */
export interface TurnTo extends TurnOptions {
  turn: Turn
  to: number
  /** If turning the requested way takes more than this, go the other way instead */
  maxDegrees?: number
  /** Which way Turns.SHORTEST goes when it's exactly 180 degrees and both ways are equal. Defaults to RIGHT. */
  aboutTurn?: LeftOrRight
}

export type TurnSpec = TurnBy | TurnTo

export interface TurnPlan {
  from: number
  to: number
  /** Always positive */
  degrees: number
  direction: LeftOrRight
  /** True when maxDegrees forced the opposite direction to the one requested */
  reversed: boolean
  fullTurn: boolean
  /** Set when the dancer whips around too fast to look smooth, by the end of this turn */
  snap?: Snap
}

export interface Snap {
  degrees: number
  beats: number
}

// Headings come from atan2, so "the same angle" can be off by a rounding error
const EPSILON = 0.01

export const oppositeTurn = (direction: LeftOrRight): LeftOrRight =>
  direction === Turns.RIGHT ? Turns.LEFT : Turns.RIGHT

export function normalizeHeading(degrees: number): number {
  const heading = ((degrees % 360) + 360) % 360
  return 360 - heading < EPSILON ? 0 : heading
}

/** Heading of a dancer standing at `from` and looking at `to` */
export function headingBetween(from: Point, to: Point): number {
  return normalizeHeading((Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI + 270)
}

/** Heading from a dancer's current spot to another named position */
export function headingToward(state: DanceMasterState, dancer: Dancer, target: Position): number {
  let from: Point = positionManager.get(state.formation, dancer.role)
  if (dancer.currentNamedPosition === Positions.OUT_OF_POSITION) {
    const translation = dancer.getTranslation()
    from = { x: from.x + translation.x, y: from.y + translation.y }
  } else {
    from = positionManager.get(state.formation, dancer.currentNamedPosition)
  }
  return headingBetween(from, positionManager.get(state.formation, target))
}

/** Heading a move should finish on at a given position, or null for EndFacing.NO_CHANGE */
export function headingForEndFacing(endFacing: EndFacingType, position: Position): number | null {
  const danceMaster = getDanceMaster()
  const { formation } = danceMaster.state
  const spot = positionManager.get(formation, position)
  switch (endFacing) {
    case EndFacing.CENTER:
      return spot.rotation
    case EndFacing.AWAY_FROM_CENTER:
      return normalizeHeading(spot.rotation + 180)
    case EndFacing.NO_CHANGE:
      return null
    default: {
      const other = danceMaster.getPositionNameFromRelationship(position, endFacing)
      return headingBetween(spot, positionManager.get(formation, other))
    }
  }
}

/** Where a dancer ends up by walking straight ahead (or back, if distance is negative) */
export function forwardOffset(heading: number, distance: number): Point {
  const radians = (heading * Math.PI) / 180
  return { x: -Math.sin(radians) * distance, y: Math.cos(radians) * distance }
}

/** Direction and size of the shortest turn between two headings */
export function shortestTurn(
  from: number,
  to: number,
  aboutTurn: LeftOrRight = Turns.RIGHT,
): { turn: LeftOrRight; degrees: number } {
  const clockwise = normalizeHeading(to - from)
  const isAboutTurn = Math.abs(clockwise - 180) < EPSILON
  const turnsRight = isAboutTurn ? aboutTurn === Turns.RIGHT : clockwise < 180
  return turnsRight
    ? { turn: Turns.RIGHT, degrees: clockwise }
    : { turn: Turns.LEFT, degrees: 360 - clockwise }
}

export function planTurn(from: number, spec: TurnSpec): TurnPlan {
  let direction: LeftOrRight
  let degrees: number
  let reversed = false

  if ('degrees' in spec) {
    direction = spec.turn
    degrees = spec.degrees
  } else if (spec.turn === Turns.SHORTEST) {
    ({ turn: direction, degrees } = shortestTurn(from, spec.to, spec.aboutTurn))
  } else {
    direction = spec.turn
    degrees = normalizeHeading(direction === Turns.RIGHT ? spec.to - from : from - spec.to)
    if (spec.maxDegrees !== undefined && degrees > spec.maxDegrees + EPSILON) {
      direction = oppositeTurn(direction)
      degrees = 360 - degrees
      reversed = true
    }
  }

  return {
    from,
    to: direction === Turns.RIGHT ? from + degrees : from - degrees,
    degrees,
    direction,
    reversed,
    fullTurn: spec.fullTurn ?? false,
  }
}

// The furthest dancers can turn in this many beats without it looking like a snap. Quickly turning to someone beside
// you is fine, but turning around in a beat isn't.
const SMOOTH_LIMITS: Snap[] = [
  { beats: 0.25, degrees: 60 },
  { beats: 1, degrees: 150 },
]

interface TimedTurn {
  plan: TurnPlan
  startBeat: number
  endBeat: number
}

/** Mark the turns that whip a dancer around, looking at everything they do within a beat rather than each turn alone */
function markSnaps(turns: TimedTurn[]): void {
  const latestFirst = [...turns].reverse()
  const headingAt = (beat: number) => {
    const current = latestFirst.find(({ startBeat }) => startBeat <= beat)
    if (!current) return turns[0].plan.from
    const { plan, startBeat, endBeat } = current
    if (beat >= endBeat) return plan.to
    return plan.from + ((plan.to - plan.from) * (beat - startBeat)) / (endBeat - startBeat)
  }
  const lastBeat = Math.max(...turns.map(({ endBeat }) => endBeat))

  for (const limit of SMOOTH_LIMITS) {
    // Speed only changes where a turn starts or ends, so the furthest anyone gets is just before or after one of those
    const windowEnds = turns
      .flatMap(({ startBeat, endBeat }) => [startBeat, endBeat, startBeat + limit.beats, endBeat + limit.beats])
      .filter((beat) => beat <= lastBeat + EPSILON)
    for (const end of windowEnds) {
      const degrees = Math.abs(headingAt(end) - headingAt(end - limit.beats))
      if (degrees <= limit.degrees + EPSILON) continue
      const { plan } = latestFirst.find(({ startBeat }) => startBeat < end) ?? turns[0]
      if (!plan.snap || degrees > plan.snap.degrees) plan.snap = { degrees, beats: limit.beats }
    }
  }
}

/** Build (but don't start) an animation that performs one or more turns back to back */
export function makeTurnTimeline(
  dancer: Dancer,
  turns: TurnSpec | TurnSpec[],
  onComplete?: () => void,
): anime.AnimeTimelineInstance {
  const starts: (() => void)[] = []
  const timeline = anime.timeline({
    targets: dancer.arrowElem,
    easing: 'linear',
    autoplay: false,
    complete: () => {
      // Rounding can leave the last turn a hair short of its end, or even without a start if it was very short
      starts.forEach((start) => start())
      danceMonitor.turnFinished(dancer)
      onComplete?.()
    },
  })

  let heading = dancer.arrowAngle
  let beat = 0
  const timedTurns = (Array.isArray(turns) ? turns : [turns]).map((spec): TimedTurn => {
    const plan = planTurn(heading, spec)
    const startBeat = spec.startBeat ?? beat
    heading = plan.to
    beat = startBeat + spec.beats
    return { plan, startBeat, endBeat: beat }
  })
  markSnaps(timedTurns)

  for (const { plan, startBeat, endBeat } of timedTurns) {
    // anime.js says that something began a frame late, which can be after it's over
    let hasStarted = false
    const start = () => {
      if (hasStarted) return
      hasStarted = true
      danceMonitor.turnStarted(dancer, plan)
    }
    starts.push(start)
    timeline.add({
      rotate: plan.to,
      duration: (endBeat - startBeat) * BEATS,
      begin: start,
      complete: () => {
        start()
        dancer.currentPose.rotation = plan.to
        danceMonitor.turnFinished(dancer)
      },
    }, startBeat * BEATS)
  }
  return timeline
}

export function turnDancer(dancer: Dancer, turns: TurnSpec | TurnSpec[], onComplete?: () => void): Promise<void> {
  const timeline = makeTurnTimeline(dancer, turns, onComplete)
  timeline.play()
  return timeline.finished
}
