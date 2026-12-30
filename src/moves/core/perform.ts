import anime from 'animejs'
import { BEATS, EndFacing, Pivots, Positions, Relationships, Role } from '../../enums'
import { danceMonitor } from '../../danceMonitor'
import { headerManager } from '../../header'
import { planActions } from './actions'
import { isActive } from './isActive'
import { positionManager } from './positions'
import { getDanceMaster } from './registry'
import { SPOT_TOLERANCE, relatedSpot, spotAt, spotOf } from './spots'
import { makeTickerTimeline } from './ticker'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from './turn'
import { distanceBetween, poseOf } from './whereabouts'
import type { Action, ActionPlan, Surroundings } from './actions'
import type { Dancer, Pivot, Point, Pose, Position, Relationship, WhosActive } from '../../types'

interface PerformOptions {
  title: string
  whosActive?: WhosActive
  /** Count the beats in the header. Turn off for quick adjustments between counted moves. */
  countBeats?: boolean
  /** Extra animation to play alongside, such as sounds */
  alongside?: anime.AnimeTimelineInstance[]
  /** Whose place each dancer takes, for when that isn't on a spot, such as after advancing */
  endsOn?: (dancer: Dancer) => Position
  /** Called for each active dancer once everyone has finished */
  onFinish?: (dancer: Dancer) => void
}

/** Where a dancer started, and the spot that was theirs. The place may not be on that spot, or on any. */
interface Whereabouts {
  start: Pose
  spot: Position
}

const whoStartedAt = (everyone: Whereabouts[], point: Point) =>
  everyone.find(({ start }) => distanceBetween(start, point) <= SPOT_TOLERANCE)

function surroundingsOf(dancer: Dancer, start: Pose, everyone: Whereabouts[]): Surroundings {
  const { state } = getDanceMaster()
  const spotPose = (relationship: Relationship) =>
    positionManager.get(state.formation, relatedSpot(dancer, relationship))

  const headingOf: Surroundings['headingOf'] = (target, from) => {
    // Dancers who have walked to another spot face their partner or corner from there. Off the spots, they're in the
    // place of whoever was there before, and face where the others really are.
    const onSpot = spotAt(state.formation, from)
    const spot = onSpot ?? whoStartedAt(everyone, from)?.spot ?? dancer.currentNamedPosition
    if (!onSpot && target in Relationships) {
      const otherSpot = getDanceMaster().getPositionNameFromRelationship(spot, target as Relationship)
      const other = everyone.find((someone) => someone.spot === otherSpot)
      if (other) return headingBetween(from, other.start)
    }
    if (spot !== Positions.OUT_OF_POSITION) return headingForEndFacing(target, spot)!
    switch (target) {
      case EndFacing.CENTER:
        return headingBetween(from, positionManager.setCenter)
      case EndFacing.AWAY_FROM_CENTER:
        return headingBetween(positionManager.setCenter, from)
      default:
        return headingBetween(from, spotPose(target))
    }
  }

  const pivotPoint = (pivot: Pivot, from: Pose): Point => {
    if (pivot === Pivots.SET_CENTER) return positionManager.setCenter
    // Everyone is planned from where they stand now, so there is no telling where the other dancer will be later
    if (distanceBetween(from, start) > SPOT_TOLERANCE) {
      throw new Error(`to circle your ${pivot} after moving, start a new perform`)
    }
    const otherSpot = relatedSpot(dancer, pivot)
    const other = Object.values(state.dancers).find((d) => spotOf(d) === otherSpot)
    const otherPose = other ? poseOf(other) : spotPose(pivot)
    return { x: (from.x + otherPose.x) / 2, y: (from.y + otherPose.y) / 2 }
  }

  return { scale: positionManager.scaleFactor, headingOf, pivotPoint }
}

function makePathAnimation(dancer: Dancer, start: Pose, { path }: ActionPlan): anime.AnimeInstance {
  const translation = dancer.getTranslation()
  // One animation with keyframes. A timeline gets slow to build with this many parts.
  const keyframes = path.map(({ x, y, startBeat, beats, easing }, i) => {
    const previousEnd = i > 0 ? path[i - 1].startBeat + path[i - 1].beats : 0
    const timing = { duration: beats * BEATS, delay: Math.max(0, startBeat - previousEnd) * BEATS, easing }
    return {
      x: { value: translation.x + x - start.x, ...timing },
      y: { value: translation.y + y - start.y, ...timing },
    }
  })
  return anime({
    targets: dancer.elem,
    autoplay: false,
    translateX: keyframes.map((frame) => frame.x),
    translateY: keyframes.map((frame) => frame.y),
  })
}

/**
 * Dance a list of actions with every active dancer, each from their own point of view.
 * Pass a function when the actions need something specific to a dancer, such as the spot they are heading for.
 */
export async function perform(
  actions: Action[] | ((dancer: Dancer) => Action[]),
  { title, whosActive = Role.ALL, countBeats = true, alongside = [], endsOn, onFinish }: PerformOptions,
): Promise<void> {
  headerManager.update(title)
  const { state } = getDanceMaster()

  // Plan everyone before anyone moves, so dancers agree on where the others are
  const everyone = Object.values(state.dancers).map((dancer) => ({ start: poseOf(dancer), spot: spotOf(dancer) }))
  const plans = Object.values(state.dancers)
    .filter((dancer) => isActive(dancer, whosActive))
    .map((dancer) => {
      const start = poseOf(dancer)
      const ownActions = typeof actions === 'function' ? actions(dancer) : actions
      const newSpot = endsOn?.(dancer)
      return { dancer, start, newSpot, plan: planActions(start, ownActions, surroundingsOf(dancer, start, everyone)) }
    })

  const timelines: anime.AnimeInstance[] = [...alongside]
  for (const { dancer, start, plan } of plans) {
    if (plan.path.length > 0) {
      const walk = makePathAnimation(dancer, start, plan)
      danceMonitor.pathStarted(dancer)
      void walk.finished.then(() => danceMonitor.pathFinished(dancer))
      timelines.push(walk)
    }
    if (plan.turns.length > 0) timelines.push(makeTurnTimeline(dancer, plan.turns))
  }
  if (countBeats) timelines.push(makeTickerTimeline(Math.max(0, ...plans.map(({ plan }) => plan.beats))))

  timelines.forEach((timeline) => timeline.play())
  await Promise.all(timelines.map((timeline) => timeline.finished))

  for (const { dancer, start, plan, newSpot } of plans) {
    if (distanceBetween(plan.end, start) > SPOT_TOLERANCE) {
      dancer.currentNamedPosition = 
        spotAt(state.formation, plan.end) ?? newSpot ?? dancer.currentNamedPosition
    }
    onFinish?.(dancer)
  }
}
