import anime from 'animejs'
import { BEATS, DancerLayouts, EndFacing, Pivots, Positions, Relationships, Role } from '../../enums'
import { headerManager } from '../../header'
import { planActions } from './actions'
import { isActive } from './isActive'
import { positionManager } from './positions'
import { makeTickerTimeline } from './ticker'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from './turn'
import type { Action, ActionPlan, FaceTarget, Surroundings } from './actions'
import type { Dancer, DanceMasterInstance, Pivot, Point, Pose, Position, RoleName } from '../../types'

const SPOT_TOLERANCE = 2

interface PerformOptions {
  title: string
  whosActive?: RoleName
  /** Count the beats in the header. Turn off for quick adjustments between counted moves. */
  countBeats?: boolean
  /** Extra animation to play alongside, such as sounds */
  alongside?: anime.AnimeTimelineInstance[]
  /** Called for each active dancer once everyone has finished */
  onFinish?: (dancer: Dancer) => void
}

function currentPose(danceMaster: DanceMasterInstance, dancer: Dancer): Pose {
  const home = positionManager.get(danceMaster.state.formation, dancer.role)
  const translation = dancer.getTranslation()
  return { x: home.x + translation.x, y: home.y + translation.y, rotation: dancer.arrowAngle }
}

/** The spot a dancer is on, or their own one if they are wandering about */
function spotOf(dancer: Dancer): Position {
  return dancer.currentNamedPosition === Positions.OUT_OF_POSITION ? dancer.role : dancer.currentNamedPosition
}

function surroundingsOf(danceMaster: DanceMasterInstance, dancer: Dancer): Surroundings {
  const { state } = danceMaster
  const relationSpot = (relationship: typeof Relationships.PARTNER | typeof Relationships.CORNER) =>
    danceMaster.getPositionNameFromRelationship(spotOf(dancer), relationship)

  const headingOf = (target: FaceTarget, from: Pose): number => {
    if (dancer.currentNamedPosition !== Positions.OUT_OF_POSITION) {
      return headingForEndFacing(danceMaster, target, dancer.currentNamedPosition)!
    }
    switch (target) {
      case EndFacing.CENTER:
        return headingBetween(from, positionManager.setCenter)
      case EndFacing.AWAY_FROM_CENTER:
        return headingBetween(positionManager.setCenter, from)
      case EndFacing.PARTNER:
        return headingBetween(from, positionManager.get(state.formation, relationSpot(Relationships.PARTNER)))
      case EndFacing.CORNER:
        return headingBetween(from, positionManager.get(state.formation, relationSpot(Relationships.CORNER)))
    }
  }

  const pivotPoint = (pivot: Pivot, from: Pose): Point => {
    if (pivot === Pivots.SET_CENTER) return positionManager.setCenter
    const otherSpot = relationSpot(pivot === Pivots.PARTNER ? Relationships.PARTNER : Relationships.CORNER)
    const other = Object.values(state.dancers).find((d) => spotOf(d) === otherSpot)
    if (!other) throw new Error(`${dancer.role} has nobody at ${otherSpot} to dance around`)
    const otherPose = currentPose(danceMaster, other)
    return { x: (from.x + otherPose.x) / 2, y: (from.y + otherPose.y) / 2 }
  }

  return { scale: positionManager.scaleFactor, headingOf, pivotPoint }
}

function makePathTimeline(dancer: Dancer, start: Pose, { path }: ActionPlan): anime.AnimeTimelineInstance {
  const translation = dancer.getTranslation()
  const timeline = anime.timeline({ targets: dancer.elem, autoplay: false })
  for (const { x, y, startBeat, beats, easing } of path) {
    timeline.add(
      {
        translateX: translation.x + x - start.x,
        translateY: translation.y + y - start.y,
        duration: beats * BEATS,
        easing,
      },
      startBeat * BEATS,
    )
  }
  return timeline
}

/** Dance a list of actions with every active dancer, each from their own point of view */
export async function perform(
  danceMaster: DanceMasterInstance,
  actions: Action[],
  { title, whosActive = Role.ALL, countBeats = true, alongside = [], onFinish }: PerformOptions,
): Promise<void> {
  headerManager.update(title)
  const { state } = danceMaster

  // Plan everyone before anyone moves, so dancers agree on where the others are
  const plans = Object.values(state.dancers)
    .filter((dancer) => isActive(dancer, whosActive))
    .map((dancer) => {
      const start = currentPose(danceMaster, dancer)
      return { dancer, start, plan: planActions(start, actions, surroundingsOf(danceMaster, dancer)) }
    })

  const timelines = [...alongside]
  for (const { dancer, start, plan } of plans) {
    if (plan.path.length > 0) timelines.push(makePathTimeline(dancer, start, plan))
    if (plan.turns.length > 0) timelines.push(makeTurnTimeline(dancer, plan.turns))
  }
  if (countBeats) timelines.push(makeTickerTimeline(Math.max(0, ...plans.map(({ plan }) => plan.beats))))

  timelines.forEach((timeline) => timeline.play())
  await Promise.all(timelines.map((timeline) => timeline.finished))

  for (const { dancer, start, plan } of plans) {
    if (Math.hypot(plan.end.x - start.x, plan.end.y - start.y) > SPOT_TOLERANCE) {
      const spot = DancerLayouts[state.formation].find((name) => {
        const { x, y } = positionManager.get(state.formation, name)
        return Math.hypot(plan.end.x - x, plan.end.y - y) <= SPOT_TOLERANCE
      })
      if (spot) dancer.currentNamedPosition = spot
    }
    onFinish?.(dancer)
  }
}
