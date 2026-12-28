import { ActionKinds, Easings, EndFacing, StepDirections, Turns } from '../../enums'
import { forwardOffset, planTurn } from './turn'
import type { TurnBy, TurnSpec } from './turn'
import type { Easing, EndFacingType, LeftOrRight, Pivot, Point, Pose, StepDirection } from '../../types'

/**
 * Building blocks for moves. Each one is relative to the dancer doing it, so the same list of actions works
 * for every dancer wherever they stand and whichever way they face. Use `perform` to dance them.
 */

export type FaceTarget = Exclude<EndFacingType, typeof EndFacing.NO_CHANGE>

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
}

interface OrbitAction {
  kind: typeof ActionKinds.ORBIT
  pivot: Pivot
  turn: LeftOrRight
  degrees: number
  beats: number
}

interface TogetherAction {
  kind: typeof ActionKinds.TOGETHER
  tracks: Action[][]
}

export type Action = StepAction | TurnAction | FaceAction | OrbitAction | TogetherAction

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

/** Turn the shortest way to look at someone or something */
export const face = (target: FaceTarget, { beats }: { beats: number }): Action => ({
  kind: ActionKinds.FACE,
  target,
  beats,
})

/**
 * Walk in a circle around something, turning as you go so it stays on the same side of you.
 * Turns.RIGHT is clockwise seen from above, the way two dancers go when they turn by the right hand.
 */
export const orbit = (
  pivot: Pivot,
  direction: LeftOrRight,
  degrees: number,
  { beats }: { beats: number },
): Action => ({ kind: ActionKinds.ORBIT, pivot, turn: direction, degrees, beats })

/** Do several lists of actions at once, such as stepping while turning. Steps ignore the turning. */
export const together = (...tracks: Action[][]): Action => ({ kind: ActionKinds.TOGETHER, tracks })

/** What a dancer needs to know about the rest of the set */
export interface Surroundings {
  scale: number
  headingOf: (target: FaceTarget, from: Pose) => number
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

function rotateAround(point: Point, pivot: Point, direction: LeftOrRight, degrees: number): Point {
  const radians = ((direction === Turns.RIGHT ? degrees : -degrees) * Math.PI) / 180
  const x = point.x - pivot.x
  const y = point.y - pivot.y
  return {
    x: pivot.x + x * Math.cos(radians) - y * Math.sin(radians),
    y: pivot.y + x * Math.sin(radians) + y * Math.cos(radians),
  }
}

/** Work out where one dancer goes, without moving anything */
export function planActions(start: Pose, actions: Action[], around: Surroundings, startBeat = 0): ActionPlan {
  const path: PathSegment[] = []
  const turns: TurnBy[] = []
  let pose = start
  let beat = startBeat

  const addTurn = (spec: TurnSpec) => {
    const { direction, degrees, to, fullTurn } = planTurn(pose.rotation, spec)
    if (degrees > 0) turns.push({ turn: direction, degrees, beats: spec.beats, fullTurn, startBeat: beat })
    pose = { ...pose, rotation: to }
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
        addTurn({ to: around.headingOf(action.target, pose), turn: Turns.SHORTEST, beats: action.beats })
        beat += action.beats
        break
      case ActionKinds.ORBIT: {
        const from = pose
        const pivot = around.pivotPoint(action.pivot, pose)
        const segments = Math.ceil(action.degrees / DEGREES_PER_ORBIT_SEGMENT)
        const beats = action.beats / segments
        for (let i = 1; i <= segments; i++) {
          const point = rotateAround(from, pivot, action.turn, (action.degrees * i) / segments)
          path.push({ ...point, startBeat: beat + (i - 1) * beats, beats, easing: Easings.LINEAR })
        }
        addTurn({ turn: action.turn, degrees: action.degrees, beats: action.beats })
        pose = { ...pose, ...rotateAround(from, pivot, action.turn, action.degrees) }
        beat += action.beats
        break
      }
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
