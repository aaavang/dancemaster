import { ActionKinds, Easings, EndFacing, Pivots, StepDirections, Turns } from '../../enums'
import { forwardOffset, headingBetween, normalizeHeading, oppositeTurn, planTurn, shortestTurn } from './turn'
import { curveThrough, headingsAlong, unwrapHeadings } from './curve'
import type { TurnBy, TurnSpec } from './turn'
import type { Easing, EndFacingType, LeftOrRight, Pivot, Point, Pose, StepDirection } from '../../types'

/**
 * Building blocks for moves. Each one is relative to the dancer doing it, so the same list of actions works
 * for every dancer wherever they stand and whichever way they face. Use `perform` to dance them.
 */

/** Someone or something to look at, or an exact heading */
export type FaceTarget = Exclude<EndFacingType, typeof EndFacing.NO_CHANGE> | number
type NamedFaceTarget = Exclude<FaceTarget, number>

interface StepAction {
  kind: typeof ActionKinds.STEP
  direction: StepDirection
  distance: number
  beats: number
  easing: Easing
}

interface TurnAction {
  kind: typeof ActionKinds.TURN
  spec: TurnSpec
}

interface FaceAction {
  kind: typeof ActionKinds.FACE
  target: FaceTarget
  beats: number
  direction?: LeftOrRight
  aboutTurn?: LeftOrRight
}

interface OrbitAction {
  kind: typeof ActionKinds.ORBIT
  pivot: Pivot | Point
  turn: LeftOrRight
  degrees: number
  options: OrbitOptions
}

interface OrbitOptions {
  beats: number
  /**
   * Look at whoever you are circling, as in a turn by the hand or a swing. Dancers who were looking elsewhere turn in
   * quickly at the start. Those with another `endFacing` turn out to it smoothly during the last half circle.
   */
  faceToFace?: boolean
  /** Finish looking at this. Without `faceToFace`, dancers turn towards it bit by bit along the way. */
  endFacing?: FaceTarget
  /** Drift in or out along the way, to finish exactly here */
  endAt?: Point
  /** Move the pivot around something else meanwhile, so a couple can travel around the set while turning */
  carried?: { pivot: Pivot; turn: LeftOrRight; degrees: number }
}

interface WalkToAction {
  kind: typeof ActionKinds.WALK_TO
  point: Point
  beats: number
  veer?: LeftOrRight
  bulge: number
}

interface SwingAlongAction {
  kind: typeof ActionKinds.SWING_ALONG
  middleAt: (progress: number) => Point
  turn: LeftOrRight
  options: {
    beats: number
    fullTurns: number
    endAt: Point
    endFacing?: FaceTarget
    /** Look at each other for this many degrees around, and be looking at `endFacing` for the rest of the way */
    lookOnwardsAfter?: number
  }
}

interface TravelAction {
  kind: typeof ActionKinds.TRAVEL
  points: Point[]
  beats: number
  endFacing?: FaceTarget
  keepFacing?: boolean
  sameTimeEach?: boolean
}

interface WaitAction {
  kind: typeof ActionKinds.WAIT
  beats: number
}

interface TogetherAction {
  kind: typeof ActionKinds.TOGETHER
  tracks: Action[][]
}

export type Action =
  | StepAction
  | TurnAction
  | FaceAction
  | OrbitAction
  | WalkToAction
  | SwingAlongAction
  | TravelAction
  | WaitAction
  | TogetherAction

/** Move in a straight line without turning. Distances are in full-size pixels and shrink on small screens. */
export const step = (
  direction: StepDirection,
  distance: number,
  { beats, easing = Easings.LINEAR }: { beats: number; easing?: Easing },
): Action => ({ kind: ActionKinds.STEP, direction, distance, beats, easing })

/** Turn on the spot */
export const turn = (
  direction: LeftOrRight,
  degrees: number,
  { beats, fullTurn }: { beats: number; fullTurn?: boolean },
): Action => ({ kind: ActionKinds.TURN, spec: { turn: direction, degrees, beats, fullTurn } })

/**
 * Turn to look at someone or something. Goes the shortest way unless you give a `direction`.
 * `aboutTurn` is which way is shortest if they are right behind you.
 */
export const face = (
  target: FaceTarget,
  { beats, direction, aboutTurn }: { beats: number; direction?: LeftOrRight; aboutTurn?: LeftOrRight },
): Action => ({ kind: ActionKinds.FACE, target, beats, direction, aboutTurn })

/**
 * Walk in a circle around something, turning as you go so it stays on the same side of you.
 * Turns.RIGHT is clockwise seen from above, the way two dancers go when they turn by the right hand.
 */
export const orbit = (
  pivot: Pivot | Point,
  direction: LeftOrRight,
  degrees: number,
  options: OrbitOptions,
): Action => ({ kind: ActionKinds.ORBIT, pivot, turn: direction, degrees, options })

/**
 * Walk to a point without turning. Set `veer` to curve to your left or right on the way, to pass someone.
 * `bulge` is how far to curve, as a fraction of the distance.
 */
export const walkTo = (
  { x, y }: Point,
  { beats, veer, bulge = 0.1 }: { beats: number; veer?: LeftOrRight; bulge?: number },
): Action => ({ kind: ActionKinds.WALK_TO, point: { x, y }, beats, veer, bulge })

/**
 * Swing around with someone, face to face, while the two of you travel. `middleAt` is where the point between you is
 * after part (0 to 1) of the way. You go around each other `fullTurns` times, and then as far as it takes to reach
 * `endAt`.
 */
export const swingAlong = (
  middleAt: (progress: number) => Point,
  direction: LeftOrRight,
  options: SwingAlongAction['options'],
): Action => ({ kind: ActionKinds.SWING_ALONG, middleAt, turn: direction, options })

/**
 * Dance along a smooth curve through some points, looking where you are going. Turns out to `endFacing` just before
 * arriving at the last one. With `keepFacing` you don't turn at all.
 * You go at a steady speed, or with `sameTimeEach` take the same time between points, to stay beside someone whose way
 * is longer or shorter than yours.
 */
export const travel = (
  points: Point[],
  options: { beats: number; endFacing?: FaceTarget; keepFacing?: boolean; sameTimeEach?: boolean },
): Action => ({ kind: ActionKinds.TRAVEL, points, ...options })

/** Stand still */
export const wait = (beats: number): Action => ({ kind: ActionKinds.WAIT, beats })

/** Do several lists of actions at once, such as stepping while turning. Steps ignore the turning. */
export const together = (...tracks: Action[][]): Action => ({ kind: ActionKinds.TOGETHER, tracks })

/** What a dancer needs to know about the rest of the set */
export interface Surroundings {
  scale: number
  headingOf: (target: NamedFaceTarget, from: Pose) => number
  pivotPoint: (pivot: Pivot, from: Pose) => Point
}

export interface PathSegment extends Point {
  startBeat: number
  beats: number
  easing: Easing
}

export interface ActionPlan {
  path: PathSegment[]
  turns: TurnBy[]
  end: Pose
  beats: number
}

const STEP_ANGLES: Record<StepDirection, number> = {
  [StepDirections.FORWARD]: 0,
  [StepDirections.RIGHT]: 90,
  [StepDirections.BACK]: 180,
  [StepDirections.LEFT]: 270,
}

// Curves are drawn as short straight lines
const DEGREES_PER_ORBIT_SEGMENT = 15
const SEGMENTS_PER_CURVED_WALK = 8

const TRAVEL_SEGMENTS_PER_BEAT = 6
// How fast travelling dancers turn on top of following the curve, when they set off and arrive
const TRAVEL_TURN_DEGREES_PER_BEAT = 80

// How close partners hold each other when they swing along, and how long they take to get there
const SWING_RADIUS = 45
const COMING_TOGETHER_BEATS = 1.5
// How close to a whole turn still counts as stopping just short of it
const JUST_SHORT_DEGREES = 30

export function rotateAround(point: Point, pivot: Point, direction: LeftOrRight, degrees: number): Point {
  const radians = ((direction === Turns.RIGHT ? degrees : -degrees) * Math.PI) / 180
  const x = point.x - pivot.x
  const y = point.y - pivot.y
  return {
    x: pivot.x + x * Math.cos(radians) - y * Math.sin(radians),
    y: pivot.y + x * Math.sin(radians) + y * Math.cos(radians),
  }
}

/** Where an orbiting dancer is after each fraction (0 to 1) of the way round */
function planOrbit(
  from: Point,
  { turn: direction, degrees, options: { endAt, carried } }: OrbitAction,
  pivot: Point,
  pivotPoint: (pivot: Pivot) => Point,
): (progress: number) => Point {
  const pivotOffset = (progress: number): Point => {
    if (!carried) return { x: 0, y: 0 }
    const moved = rotateAround(pivot, pivotPoint(carried.pivot), carried.turn, carried.degrees * progress)
    return { x: moved.x - pivot.x, y: moved.y - pivot.y }
  }

  // Undo the orbit from the end point, to find how far to drift as seen by someone turning along with it
  let drift = { x: 0, y: 0 }
  if (endAt) {
    const offset = pivotOffset(1)
    const target = rotateAround({ x: endAt.x - offset.x, y: endAt.y - offset.y }, pivot, oppositeTurn(direction), degrees)
    drift = { x: target.x - from.x, y: target.y - from.y }
  }

  return (progress) => {
    const drifted = { x: from.x + drift.x * progress, y: from.y + drift.y * progress }
    const turned = rotateAround(drifted, pivot, direction, degrees * progress)
    const offset = pivotOffset(progress)
    return { x: turned.x + offset.x, y: turned.y + offset.y }
  }
}

/** How far a dancer turns during an orbit. Turning straight back cancels the orbit out, rather than adding to it. */
function planOrbitTurn(
  from: number,
  { turn: direction, degrees, options: { beats } }: OrbitAction,
  endHeading: number | undefined,
): TurnBy {
  let total = degrees
  if (endHeading !== undefined) {
    const heading = direction === Turns.RIGHT ? from + degrees : from - degrees
    const correction = shortestTurn(heading, endHeading, oppositeTurn(direction))
    total += correction.turn === direction ? correction.degrees : -correction.degrees
  }
  return {
    turn: total < 0 ? oppositeTurn(direction) : direction,
    degrees: Math.abs(total),
    beats,
    // Going all the way round something is not the same as spinning on the spot
    fullTurn: total > 359.9,
  }
}

/** How long dancers take to turn in to someone at the start of a turn or swing */
const TURN_IN_BEATS = 1.5
const LONGEST_TURN_IN_BEATS = 2
const SMOOTH_DEGREES_PER_BEAT = 118
const FASTEST_DEGREES_PER_BEAT = 135
/** Faster than this is a snap, so in a turn this short it's better to turn the other way */
const SNAP_DEGREES_PER_BEAT = 150
const SHORT_TURN_BEATS = 2
/** From this far around, someone is behind you, and you can turn towards them either way */
const BEHIND_DEGREES = 150
/**
 * The other dancer is already moving around you while you turn towards them. If that's the same way, you have further
 * to turn and need longer. Short turns need most of the time for it, or they'd be a snap.
 */
const turnInBeats = (
  degrees: number,
  { sweepPerBeat, totalBeats, outBeats }: { sweepPerBeat: number; totalBeats: number; outBeats: number },
): number => {
  const beatsAt = (degreesPerBeat: number) => {
    if (degrees <= 0) return 0
    return sweepPerBeat < degreesPerBeat ? degrees / (degreesPerBeat - sweepPerBeat) : Infinity
  }
  const comfortable = Math.min(Math.max(TURN_IN_BEATS, beatsAt(SMOOTH_DEGREES_PER_BEAT)), LONGEST_TURN_IN_BEATS)
  const beats = Math.max(
    Math.min(comfortable, totalBeats * 0.75),
    Math.min(beatsAt(FASTEST_DEGREES_PER_BEAT), totalBeats * 0.9),
  )
  // Whole tenths, so the turns after this one start on time
  return Math.min(Math.ceil(beats * 10) / 10, totalBeats - outBeats)
}

/** How much of a turn or swing dancers have left when they start to turn out to face someone else */
const TURN_OUT_DEGREES = 180
/** Those who go on turning the same way have further to go, so they start earlier */
const LONG_TURN_OUT_DEGREES = 360
const SEGMENTS_PER_TURN_OUT = 10
/** How far from exactly facing the middle of the set still counts, as places in a square don't point right at it */
const FACING_CENTER_DEGREES = 30
/** How long before the end of a turn dancers may let go to look at whoever is next, in degrees around */
const LONGEST_LOOK_ONWARDS_DEGREES = 270
/** Nobody can stop turning at once, so they start slowing down this long before they face the next one, and end as long after */
const SETTLING_DEGREES = 45
/** There has to be this much left to turn after turning in, or they would have to stop too suddenly */
const LEAST_TURN_OUT_DEGREES = 25

/**
 * How far someone has turned after part (0 to 1) of turning out, if they have `degrees` to go. They start at the speed
 * they were already turning, given as the degrees they'd turn if they kept that up, and slow down to `endSpeed`.
 */
const easeTurnOut = (degrees: number, speed: number, endSpeed: number, progress: number): number =>
  speed * progress * (1 - progress) ** 2 +
  degrees * progress ** 2 * (3 - 2 * progress) -
  endSpeed * progress ** 2 * (1 - progress)

/** Where someone is after part (0 to 1) of a walk that may curve to one side */
export function pointAlongWalk(
  from: Point,
  to: Point,
  { veer, bulge = 0 }: { veer?: LeftOrRight; bulge?: number },
  progress: number,
): Point {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const side = forwardOffset(
    headingBetween(from, to) + STEP_ANGLES[veer ?? StepDirections.RIGHT],
    veer ? distance * bulge : 0,
  )
  const sideways = progress < 1 ? Math.sin(Math.PI * progress) : 0
  return {
    x: from.x + (to.x - from.x) * progress + side.x * sideways,
    y: from.y + (to.y - from.y) * progress + side.y * sideways,
  }
}

/** Work out where one dancer goes, without moving anything */
export function planActions(start: Pose, actions: Action[], around: Surroundings, startBeat = 0): ActionPlan {
  const path: PathSegment[] = []
  const turns: TurnBy[] = []
  let pose = start
  let beat = startBeat

  const addTurn = (spec: TurnSpec, startBeat = beat) => {
    const { direction, degrees, to, fullTurn } = planTurn(pose.rotation, spec)
    if (degrees > 0) turns.push({ turn: direction, degrees, beats: spec.beats, fullTurn, startBeat })
    pose = { ...pose, rotation: to }
  }

  const headingOf = (target: FaceTarget, from: Pose) =>
    typeof target === 'number' ? target : around.headingOf(target, from)

  /** Follow a curve from the current pose, as a series of straight lines */
  const addCurve = (pointAt: (progress: number) => Point, segments: number, totalBeats: number) => {
    const beats = totalBeats / segments
    for (let i = 1; i <= segments; i++) {
      path.push({ ...pointAt(i / segments), startBeat: beat + (i - 1) * beats, beats, easing: Easings.LINEAR })
    }
    pose = { ...pose, ...pointAt(1) }
  }

  /**
   * Turn in to whoever is being circled, keep looking at them while they go around by `sweep` degrees, and turn out at
   * the end if need be. You always turn in towards the other one. To face the middle of the set you go on turning the
   * same way, so over your left shoulder after going around to the left. To face anything else, like the next one you
   * turn, you stop turning once you face that way, and go the rest of the way like that. If that would be
   * too early, you go on turning the same way until you do again, or turn out the shortest way if there is no time for
   * that. `lookOnwardsAfter` says when to have turned out, in degrees around.
   */
  const addFaceToFaceTurns = (
    facingBefore: number,
    direction: LeftOrRight,
    { sweep, beats, endFacing, lookOnwardsAfter }: {
      sweep: number
      beats: number
      endFacing?: FaceTarget
      lookOnwardsAfter?: number
    },
  ) => {
    const facingAt = (progress: number) =>
      direction === Turns.RIGHT ? facingBefore + sweep * progress : facingBefore - sweep * progress
    /** The shortest turn, as degrees in the direction everyone is going around. Less than 0 is the other way. */
    const shortestOnwards = (from: number, to: number) => {
      const { turn, degrees } = shortestTurn(from, to, direction)
      return turn === direction ? degrees : -degrees
    }
    const addOnwards = (degrees: number, turnBeats: number, startBeat?: number) =>
      addTurn({
        turn: degrees < 0 ? oppositeTurn(direction) : direction,
        degrees: Math.abs(degrees),
        beats: turnBeats,
        fullTurn: degrees > 359.9,
      }, startBeat)
    const addTurnOut = ({ degrees, speed, endSpeed, turnBeats, until }: {
      degrees: number
      speed: number
      endSpeed: number
      turnBeats: number
      until: number
    }) => {
      const turnedAt = (progress: number) => easeTurnOut(degrees, speed, endSpeed, progress)
      const segmentBeats = turnBeats / SEGMENTS_PER_TURN_OUT
      for (let i = 0; i < SEGMENTS_PER_TURN_OUT; i++) {
        addOnwards(
          turnedAt((i + 1) / SEGMENTS_PER_TURN_OUT) - turnedAt(i / SEGMENTS_PER_TURN_OUT),
          segmentBeats,
          beat + until - turnBeats + i * segmentBeats,
        )
      }
    }

    const sweepPerBeat = sweep / beats
    const endHeading = endFacing === undefined ? facingAt(1) : headingOf(endFacing, pose)
    const extra = shortestOnwards(facingAt(1), endHeading)
    const turnsOut = Math.abs(extra) >= 1
    const headingToCenter = headingBetween(pose, around.pivotPoint(Pivots.SET_CENTER, pose))
    const endsFacingCenter = shortestTurn(endHeading, headingToCenter).degrees < FACING_CENTER_DEGREES
    // How long before the end of the way around they face where they'll look next
    const facesNextFor = extra < 0 ? -extra : 360 - extra
    const hasTimeToGoOn = (sweep + extra) / beats <= SMOOTH_DEGREES_PER_BEAT
    const goesOn =
      turnsOut && (endsFacingCenter || (extra > 0 && facesNextFor > LONGEST_LOOK_ONWARDS_DEGREES && hasTimeToGoOn))
    const outBeats = turnsOut ? beats * Math.min(0.5, TURN_OUT_DEGREES / sweep) : 0

    const towards = shortestOnwards(pose.rotation, facingBefore)
    const isBehind = Math.abs(towards) > BEHIND_DEGREES
    const shortestAfter = (someBeats: number) => shortestOnwards(pose.rotation, facingAt(someBeats / beats))
    const comfortableInBeats =
      Math.abs(towards) < 1 ? 0 : turnInBeats(isBehind ? 0 : towards, { sweepPerBeat, totalBeats: beats, outBeats })
    const comfortable = isBehind ? shortestAfter(comfortableInBeats) : towards + sweepPerBeat * comfortableInBeats
    // Someone who faces nearly the other way before a short turn can't catch up, so they meet the other one at the end
    const isTooFast =
      !turnsOut && beats <= SHORT_TURN_BEATS && Math.abs(comfortable) > SNAP_DEGREES_PER_BEAT * comfortableInBeats
    const inBeats = isTooFast ? beats : comfortableInBeats
    if (inBeats > 0) {
      const wanted = isTooFast ? shortestAfter(beats) : comfortable
      // In a quick turn there may be no time to catch up before turning out again
      const isRushed = turnsOut && inBeats > beats - outBeats - 0.01
      addOnwards(isRushed ? Math.min(wanted, FASTEST_DEGREES_PER_BEAT * inBeats) : wanted, inBeats)
    }

    const facesNextAfter = sweep - facesNextFor
    const passesNext =
      turnsOut &&
      !endsFacingCenter &&
      facesNextFor <= LONGEST_LOOK_ONWARDS_DEGREES &&
      facesNextAfter - sweepPerBeat * inBeats >= LEAST_TURN_OUT_DEGREES
    const outAfter = lookOnwardsAfter ?? (passesNext ? Math.min(facesNextAfter + SETTLING_DEGREES, sweep) : undefined)
    if (outAfter !== undefined) {
      // Whole tenths again, so none of the turns start before the last one is over
      const inTenths = (someBeats: number) => Math.round(someBeats * 10) / 10
      const outUntil = Math.min(inTenths(outAfter / sweepPerBeat), beats)
      const turnOutDegrees = lookOnwardsAfter === undefined ? 2 * SETTLING_DEGREES : TURN_OUT_DEGREES
      const turningBeats = inTenths(Math.min(outUntil - inBeats, turnOutDegrees / sweepPerBeat))
      const togetherBeats = outUntil - inBeats - turningBeats
      if (togetherBeats > 0.01) addOnwards(sweepPerBeat * togetherBeats, togetherBeats, beat + inBeats)
      const { rotation } = pose
      const degrees = normalizeHeading(direction === Turns.RIGHT ? endHeading - rotation : rotation - endHeading)
      addTurnOut({ degrees, speed: sweepPerBeat * turningBeats, endSpeed: 0, turnBeats: turningBeats, until: outUntil })
      return
    }

    // The faster everyone is going around, the longer it takes to get further around than that
    const spare = Math.max(FASTEST_DEGREES_PER_BEAT - sweepPerBeat, 1)
    const longOutBeats = goesOn
      ? Math.min(beats - inBeats, Math.max(LONG_TURN_OUT_DEGREES / sweepPerBeat, extra / spare))
      : outBeats
    const beatsTogether = beats - inBeats - longOutBeats
    // Turning in and out can take up all the time
    if (beatsTogether > 0.01) addOnwards(sweepPerBeat * beatsTogether, beatsTogether, beat + inBeats)
    if (longOutBeats > 0) {
      const outSweep = sweepPerBeat * longOutBeats
      const behindBy = shortestOnwards(pose.rotation, facingAt(1 - longOutBeats / beats))
      const degrees = goesOn ? behindBy + outSweep + extra : shortestOnwards(pose.rotation, endHeading)
      addTurnOut({ degrees, speed: outSweep, endSpeed: goesOn ? degrees : 0, turnBeats: longOutBeats, until: beats })
    }
  }

  for (const action of actions) {
    switch (action.kind) {
      case ActionKinds.STEP: {
        const offset = forwardOffset(
          pose.rotation + STEP_ANGLES[action.direction],
          action.distance * around.scale,
        )
        pose = { ...pose, x: pose.x + offset.x, y: pose.y + offset.y }
        path.push({ x: pose.x, y: pose.y, startBeat: beat, beats: action.beats, easing: action.easing })
        beat += action.beats
        break
      }
      case ActionKinds.TURN:
        addTurn(action.spec)
        beat += action.spec.beats
        break
      case ActionKinds.FACE:
        addTurn({
          to: headingOf(action.target, pose),
          turn: action.direction ?? Turns.SHORTEST,
          aboutTurn: action.aboutTurn,
          beats: action.beats,
        })
        beat += action.beats
        break
      case ActionKinds.ORBIT: {
        const { beats, endFacing, carried, faceToFace } = action.options
        const from = pose
        const pivotPoint = (pivot: Pivot) => around.pivotPoint(pivot, from)
        const pivot = typeof action.pivot === 'string' ? pivotPoint(action.pivot) : action.pivot
        const totalDegrees = action.degrees + (carried?.degrees ?? 0)
        const segments = Math.max(1, Math.ceil(totalDegrees / DEGREES_PER_ORBIT_SEGMENT))
        addCurve(planOrbit(from, action, pivot, pivotPoint), segments, beats)
        if (faceToFace) {
          const isSomeone = typeof action.pivot === 'string' && action.pivot !== Pivots.SET_CENTER
          const after = isSomeone ? headingOf(action.pivot as FaceTarget, pose) : headingBetween(pose, pivot)
          const before = headingBetween(from, pivot)
          // The other dancer goes around by about as much as the orbit. Any difference comes from drifting.
          const plain = action.turn === Turns.RIGHT ? before + action.degrees : before - action.degrees
          const drift = shortestTurn(plain, after)
          const sweep = action.degrees + (drift.turn === action.turn ? drift.degrees : -drift.degrees)
          addFaceToFaceTurns(before, action.turn, { sweep, beats, endFacing })
        } else {
          addTurn(planOrbitTurn(from.rotation, action, endFacing === undefined ? undefined : headingOf(endFacing, pose)))
        }
        beat += beats
        break
      }
      case ActionKinds.WALK_TO: {
        const { point, veer, bulge, beats } = action
        const from = pose
        addCurve((progress) => pointAlongWalk(from, point, { veer, bulge }, progress), veer ? SEGMENTS_PER_CURVED_WALK : 1, beats)
        beat += beats
        break
      }
      case ActionKinds.SWING_ALONG: {
        const { middleAt, turn: direction, options: { beats, fullTurns, endAt, endFacing, lookOnwardsAfter } } = action
        const [startMiddle, endMiddle] = [middleAt(0), middleAt(1)]
        const startHeading = headingBetween(startMiddle, pose)
        const endHeading = headingBetween(endMiddle, endAt)
        const onwards = normalizeHeading(
          direction === Turns.RIGHT ? endHeading - startHeading : startHeading - endHeading,
        )
        // Stopping just short of where you began isn't another whole turn, or partners could go around a turn apart
        const isJustShort = fullTurns > 0 && onwards > 360 - JUST_SHORT_DEGREES
        const sweep = 360 * fullTurns + onwards - (isJustShort ? 360 : 0)
        const startRadius = Math.hypot(pose.x - startMiddle.x, pose.y - startMiddle.y)
        const endRadius = Math.hypot(endAt.x - endMiddle.x, endAt.y - endMiddle.y)
        const pointAt = (progress: number): Point => {
          const middle = middleAt(progress)
          // Come together at the start and spread out again at the end
          const closeness = Math.min(1, (beats * Math.min(progress, 1 - progress)) / COMING_TOGETHER_BEATS)
          const homeRadius = progress < 0.5 ? startRadius : endRadius
          const radius = homeRadius + (SWING_RADIUS * around.scale - homeRadius) * closeness
          const turned = direction === Turns.RIGHT ? sweep * progress : -sweep * progress
          const offset = forwardOffset(startHeading + turned, radius)
          return { x: middle.x + offset.x, y: middle.y + offset.y }
        }
        addCurve(pointAt, Math.ceil(sweep / DEGREES_PER_ORBIT_SEGMENT), beats)
        addFaceToFaceTurns(startHeading + 180, direction, { sweep, beats, endFacing, lookOnwardsAfter })
        beat += beats
        break
      }
      case ActionKinds.TRAVEL: {
        const { points, beats, endFacing, keepFacing, sameTimeEach } = action
        const { rotation } = pose
        const pointAt = curveThrough([pose, ...points], { sameTimeEach })
        const segments = Math.ceil(beats * TRAVEL_SEGMENTS_PER_BEAT)
        addCurve(pointAt, segments, beats)
        if (keepFacing) {
          beat += beats
          break
        }

        const along = unwrapHeadings(headingsAlong(pointAt, segments), rotation)
        const last = along[segments]
        const [end] = endFacing === undefined ? [last] : unwrapHeadings([headingOf(endFacing, pose)], last)
        // How much of the way it takes to turn from or to another heading
        const partFor = (degrees: number) => Math.max(0.5, Math.abs(degrees) / TRAVEL_TURN_DEGREES_PER_BEAT) / beats
        const [turnIn, turnOut] = [rotation - along[0], end - last]
        const shrink = Math.min(1, 1 / (partFor(turnIn) + partFor(turnOut)))
        const [partIn, partOut] = [partFor(turnIn) * shrink, partFor(turnOut) * shrink]
        const headingAt = (i: number) => {
          const progress = i / segments
          const before = Math.max(0, 1 - progress / partIn)
          const after = Math.max(0, 1 - (1 - progress) / partOut)
          return along[i] + turnIn * before + turnOut * after
        }
        for (let i = 0; i < segments; i++) {
          const change = headingAt(i + 1) - headingAt(i)
          addTurn(
            { turn: change < 0 ? Turns.LEFT : Turns.RIGHT, degrees: Math.abs(change), beats: beats / segments },
            beat + (i * beats) / segments,
          )
        }
        beat += beats
        break
      }
      case ActionKinds.WAIT:
        beat += action.beats
        break
      case ActionKinds.TOGETHER: {
        const plans = action.tracks.map((track) => planActions(pose, track, around, beat))
        const moving = plans.filter((plan) => plan.path.length > 0)
        const turning = plans.filter((plan) => plan.turns.length > 0)
        if (moving.length > 1 || turning.length > 1) {
          throw new Error('only one of the actions done together can move, and only one can turn')
        }
        path.push(...moving.flatMap((plan) => plan.path))
        turns.push(...turning.flatMap((plan) => plan.turns))
        const { x, y } = moving[0]?.end ?? pose
        pose = { x, y, rotation: turning[0]?.end.rotation ?? pose.rotation }
        beat += Math.max(0, ...plans.map((plan) => plan.beats))
        break
      }
    }
  }

  return { path, turns, end: pose, beats: beat - startBeat }
}
