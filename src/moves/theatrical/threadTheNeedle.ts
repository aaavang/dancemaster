import anime from 'animejs'
import { BEATS, Formations, MoveTraits, Positions, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation, declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { makeTickerTimeline } from '../core/ticker'
import { headingBetween, makeTurnTimeline } from '../core/turn'
import type { TurnSpec } from '../core/turn'
import type { LeftOrRight, Position } from '../../types'

export const threadTheNeedleThroughTops = async (): Promise<void> => {
  const sf = positionManager.scaleFactor
  const { formation } = getDanceMaster().state
  const topFollow = positionManager.get(formation, Positions.FIRST_TOP_FOLLOW)
  const topLead = positionManager.get(formation, Positions.FIRST_TOP_LEAD)

  const topGap = {
    x: (topFollow.x + topLead.x) / 2,
    y: topLead.y,
  }

  return threadTheNeedleCore('Thread the Needle (Tops)', [
    { posName: Positions.FIRST_SIDE_FOLLOW },
    { point: topGap },
    { point: { x: topGap.x, y: topGap.y - 120 * sf } },
    { point: { x: topFollow.x - 100 * sf, y: topFollow.y - 80 * sf } },
    { posName: Positions.SECOND_SIDE_LEAD },
    { posName: Positions.SECOND_SIDE_FOLLOW },
    { posName: Positions.SECOND_TOP_LEAD },
    { posName: Positions.SECOND_TOP_FOLLOW },
    { posName: Positions.FIRST_SIDE_LEAD },
  ], [
    Positions.FIRST_SIDE_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.FIRST_SIDE_LEAD,
  ], Turns.LEFT)
}

export const threadTheNeedleThroughSides = async (): Promise<void> => {
  const sf = positionManager.scaleFactor
  const { formation } = getDanceMaster().state
  const sideFollow = positionManager.get(formation, Positions.FIRST_SIDE_FOLLOW)
  const sideLead = positionManager.get(formation, Positions.FIRST_SIDE_LEAD)

  const sideGap = {
    x: sideLead.x,
    y: (sideFollow.y + sideLead.y) / 2,
  }

  return threadTheNeedleCore('Thread the Needle (Sides)', [
    { posName: Positions.FIRST_TOP_LEAD },
    { point: sideGap },
    { point: { x: sideGap.x + 120 * sf, y: sideGap.y } },
    { point: { x: sideLead.x + 80 * sf, y: sideLead.y + 100 * sf } },
    { posName: Positions.SECOND_TOP_FOLLOW },
    { posName: Positions.SECOND_TOP_LEAD },
    { posName: Positions.SECOND_SIDE_FOLLOW },
    { posName: Positions.SECOND_SIDE_LEAD },
    { posName: Positions.FIRST_TOP_FOLLOW },
  ], [
    Positions.FIRST_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.FIRST_TOP_FOLLOW,
  ], Turns.RIGHT)
}

type WaypointDef = { posName: Position } | { point: { x: number; y: number } }

const threadTheNeedleCore = async (
  label: string,
  waypointDefs: WaypointDef[],
  movingPosNames: Position[],
  loopDirection: LeftOrRight,
): Promise<void> => {
  headerManager.update(label)
  const state = getDanceMaster().state
  const numBeats = 16

  const waypoints = waypointDefs.map(wp =>
    'posName' in wp
      ? positionManager.get(state.formation, wp.posName)
      : wp.point
  )

  const numWaypoints = waypoints.length
  const segmentBeats = numBeats / numWaypoints
  const timelines: anime.AnimeTimelineInstance[] = []

  for (let di = 0; di < movingPosNames.length; di++) {
    const posName = movingPosNames[di]
    const dancer = Object.values(state.dancers).find(d => d.currentNamedPosition === posName)
    if (!dancer) continue

    const homePos = positionManager.get(state.formation, dancer.role)

    const startIdx = waypointDefs.findIndex(
      wp => 'posName' in wp && wp.posName === posName,
    )

    // Movement: traverse all waypoints CCW, back to start
    const moveTl = anime.timeline({
      targets: dancer.targetId,
      duration: segmentBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    for (let step = 1; step <= numWaypoints; step++) {
      const wpIdx = (startIdx + step) % numWaypoints
      const wp = waypoints[wpIdx]
      const isLast = step === numWaypoints
      moveTl.add({
        translateX: wp.x - homePos.x,
        translateY: wp.y - homePos.y,
        complete: isLast
          ? () => { dancer.currentNamedPosition = posName }
          : undefined,
      })
    }
    timelines.push(moveTl)

    // Rotation: face travel direction, then face center on last step
    const turns: TurnSpec[] = []
    for (let step = 1; step <= numWaypoints; step++) {
      const from = waypoints[(startIdx + step - 1) % numWaypoints]
      const to = waypoints[(startIdx + step) % numWaypoints]
      const isLast = step === numWaypoints
      turns.push({
        to: isLast ? positionManager.get(state.formation, posName).rotation : headingBetween(from, to),
        turn: Turns.SHORTEST,
        aboutTurn: loopDirection,
        beats: segmentBeats,
      })
    }
    timelines.push(makeTurnTimeline(dancer, turns))
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach(t => t.play())
  await Promise.all(timelines.map(t => t.finished))
}

declareTraits([threadTheNeedleThroughTops, threadTheNeedleThroughSides], MoveTraits.SPINS)

declareFormation([threadTheNeedleThroughSides, threadTheNeedleThroughTops], Formations.EIGHT_HAND_SQUARE)
