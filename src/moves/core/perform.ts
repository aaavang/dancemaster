import anime from 'animejs'
import { BEATS, EndFacing, Pivots, Positions, Relationships, Role } from '../../enums'
import { headerManager } from '../../header'
import { planActions } from './actions'
import { isActive } from './isActive'
import { positionManager } from './positions'
import { SPOT_TOLERANCE, relatedSpot, spotAt, spotOf } from './spots'
import { makeTickerTimeline } from './ticker'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from './turn'
import type { Action, ActionPlan, Surroundings } from './actions'
import type { Dancer, DanceMasterInstance, Pivot, Point, Pose, RoleName } from '../../types'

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

const distanceBetween = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function surroundingsOf(danceMaster: DanceMasterInstance, dancer: Dancer, start: Pose): Surroundings {
  const { state } = danceMaster
  const spotPose = (relationship: typeof Relationships.PARTNER | typeof Relationships.CORNER) =>
    positionManager.get(state.formation, relatedSpot(danceMaster, dancer, relationship))

  const headingOf: Surroundings['headingOf'] = (target, from) => {
    // Dancers who have walked to another spot face their partner or corner from there
    const spot = spotAt(state.formation, from) ?? dancer.currentNamedPosition
    if (spot !== Positions.OUT_OF_POSITION) return headingForEndFacing(danceMaster, target, spot)!
    switch (target) {
      case EndFacing.CENTER:
        return headingBetween(from, positionManager.setCenter)
      case EndFacing.AWAY_FROM_CENTER:
        return headingBetween(positionManager.setCenter, from)
      case EndFacing.PARTNER:
        return headingBetween(from, spotPose(Relationships.PARTNER))
      case EndFacing.CORNER:
        return headingBetween(from, spotPose(Relationships.CORNER))
    }
  }

  const pivotPoint = (pivot: Pivot, from: Pose): Point => {
    if (pivot === Pivots.SET_CENTER) return positionManager.setCenter
    // Everyone is planned from where they stand now, so there is no telling where the other dancer will be later
    if (distanceBetween(from, start) > SPOT_TOLERANCE) {
      throw new Error(`to circle your ${pivot} after moving, start a new perform`)
    }
    const otherSpot = relatedSpot(danceMaster, dancer, pivot)
    const other = Object.values(state.dancers).find((d) => spotOf(d) === otherSpot)
    const otherPose = other ? currentPose(danceMaster, other) : spotPose(pivot)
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
  danceMaster: DanceMasterInstance,
  actions: Action[] | ((dancer: Dancer) => Action[]),
  { title, whosActive = Role.ALL, countBeats = true, alongside = [], onFinish }: PerformOptions,
): Promise<void> {
  headerManager.update(title)
  const { state } = danceMaster

  // Plan everyone before anyone moves, so dancers agree on where the others are
  const plans = Object.values(state.dancers)
    .filter((dancer) => isActive(dancer, whosActive))
    .map((dancer) => {
      const start = currentPose(danceMaster, dancer)
      const ownActions = typeof actions === 'function' ? actions(dancer) : actions
      return { dancer, start, plan: planActions(start, ownActions, surroundingsOf(danceMaster, dancer, start)) }
    })

  const timelines: anime.AnimeInstance[] = [...alongside]
  for (const { dancer, start, plan } of plans) {
    if (plan.path.length > 0) timelines.push(makePathAnimation(dancer, start, plan))
    if (plan.turns.length > 0) timelines.push(makeTurnTimeline(dancer, plan.turns))
  }
  if (countBeats) timelines.push(makeTickerTimeline(Math.max(0, ...plans.map(({ plan }) => plan.beats))))

  timelines.forEach((timeline) => timeline.play())
  await Promise.all(timelines.map((timeline) => timeline.finished))

  for (const { dancer, start, plan } of plans) {
    if (distanceBetween(plan.end, start) > SPOT_TOLERANCE) {
      dancer.currentNamedPosition = spotAt(state.formation, plan.end) ?? dancer.currentNamedPosition
    }
    onFinish?.(dancer)
  }
}
