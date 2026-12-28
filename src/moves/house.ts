import anime from 'animejs'
import {
  BEATS,
  DancerLayouts,
  Directions,
  EndFacing,
  FormationGroups,
  Group,
  Relationships,
  Turns,
  headerManager,
  makeTickerTimeline,
  positionManager,
} from './utils'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from './turn'
import type { Dancer, DanceMasterInstance, EndFacingType, LeftOrRight, Position } from '../types'

export const quarterHouse = async (
  danceMaster: DanceMasterInstance,
  direction: LeftOrRight,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
): Promise<unknown[]> => {
  headerManager.update(`Quarter House ${direction}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  const groups: Record<string, typeof state.dancers[string][]> = {}
  for (const dancer of Object.values(state.dancers)) {
    const group = FormationGroups[state.formation][dancer.currentNamedPosition]
    if (!groups[group]) {
      groups[group] = []
    }
    groups[group].push(dancer)
  }

  for (const group of Object.values(groups)) {
    const lead = group.find(
      (dancer) =>
        DancerLayouts[state.formation].indexOf(dancer.currentNamedPosition) % 2 === 0,
    )!
    const follow = group.find(
      (dancer) =>
        DancerLayouts[state.formation].indexOf(dancer.currentNamedPosition) % 2 === 1,
    )!

    const timeline = anime.timeline({
      duration: 2 * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    let leadsMoving = direction === Directions.RIGHT
    for (let i = 0; i < 2; ++i) {
      const movingDancer = leadsMoving ? lead : follow
      const partner = leadsMoving ? follow : lead

      const currentPosition = positionManager.get(state.formation, movingDancer.currentNamedPosition)
      const nextPositionName = danceMaster.getNextPositionNameOfSameRole(direction, movingDancer.currentNamedPosition)
      const partnerNextPositionName = danceMaster.getNextPositionNameOfSameRole(direction, partner.currentNamedPosition)
      const nextPosition = positionManager.get(state.formation, nextPositionName)
      const movingCurrentOffsets = movingDancer.getTranslation()

      const translateX = movingCurrentOffsets.x + (nextPosition.x - currentPosition.x)
      const translateY = movingCurrentOffsets.y + (nextPosition.y - currentPosition.y)

      timeline.add({
        targets: movingDancer.targetId,
        translateX,
        translateY,
        complete: () => {
          movingDancer.currentNamedPosition = nextPositionName
        },
      })

      let intermediateStartPosition: Position
      let intermediateTargetPosition: Position
      if (direction === Directions.RIGHT) {
        if (leadsMoving) {
          intermediateStartPosition = nextPositionName
          intermediateTargetPosition = partner.currentNamedPosition
        } else {
          intermediateStartPosition = movingDancer.currentNamedPosition
          intermediateTargetPosition = partnerNextPositionName
        }
      } else {
        if (leadsMoving) {
          intermediateStartPosition = movingDancer.currentNamedPosition
          intermediateTargetPosition = partnerNextPositionName
        } else {
          intermediateStartPosition = nextPositionName
          intermediateTargetPosition = partner.currentNamedPosition
        }
      }

      // Keep looking at your partner while the couple turns
      const endHeading = headingForEndFacing(danceMaster, endFacing, nextPositionName)
      const partnerNextPosition = positionManager.get(state.formation, partnerNextPositionName)
      timelines.push(
        makeTurnTimeline(movingDancer, [
          {
            to: headingBetween(
              positionManager.get(state.formation, intermediateStartPosition),
              positionManager.get(state.formation, intermediateTargetPosition),
            ),
            turn: direction,
            beats: 2,
          },
          endHeading === null
            ? { to: headingBetween(nextPosition, partnerNextPosition), turn: direction, beats: 2 }
            : { to: endHeading, turn: Turns.SHORTEST, beats: 2 },
        ]),
      )

      leadsMoving = !leadsMoving
    }
    timelines.push(timeline)
  }

  const tickerTimeline = makeTickerTimeline(4)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const quarterHouseRight = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterHouse(danceMaster, Directions.RIGHT)
export const quarterHouseLeft = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  quarterHouse(danceMaster, Directions.LEFT)

export const aroundTheHouse = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Around the House')
  headerManager.freeze()
  for (let i = 0; i < 4; i++) {
    await quarterHouse(danceMaster, Directions.RIGHT)
  }
  headerManager.unfreeze()
}

export const seeSaw = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('See Saw')
  headerManager.freeze()
  for (let i = 0; i < 4; i++) {
    const isLast = i === 3
    await quarterHouse(danceMaster, Directions.LEFT, isLast ? EndFacing.CENTER : EndFacing.NO_CHANGE)
  }
  headerManager.unfreeze()
}

// --- Lead Around: partners walk side-by-side in concentric circles ---
// Leads trace the inner circle, follows the outer circle.

interface CoupleCircleParams {
  lead: Dancer
  follow: Dancer
  startAngle: number
  leadRadius: number
  followRadius: number
}

const STEPS_PER_CIRCLE = 8
const ANGLE_PER_STEP = (2 * Math.PI) / STEPS_PER_CIRCLE

// Fixed angles so opposite couples are always 180° apart (rotating cross)
const GROUP_ANGLES: Record<string, number> = {
  [Group.TOP]: -Math.PI / 2,
  [Group.FIRST_SIDE]: 0,
  [Group.BOTTOM]: Math.PI / 2,
  [Group.SECOND_SIDE]: Math.PI,
}

interface CoupleCircleResult {
  couples: CoupleCircleParams[]
  formationCenter: { x: number; y: number }
}

function computeCoupleCircleParams(
  danceMaster: DanceMasterInstance,
): CoupleCircleResult {
  const state = danceMaster.state
  const layout = DancerLayouts[state.formation]

  const groups: Record<string, { groupName: string; dancers: typeof state.dancers[string][] }> = {}
  for (const dancer of Object.values(state.dancers)) {
    const groupName = FormationGroups[state.formation][dancer.currentNamedPosition]
    if (!groups[groupName]) groups[groupName] = { groupName, dancers: [] }
    groups[groupName].dancers.push(dancer)
  }

  // Compute the actual formation center from couple midpoints
  let totalMidX = 0
  let totalMidY = 0
  let coupleCount = 0

  const rawCouples = Object.values(groups).map(({ groupName, dancers }) => {
    const lead = dancers.find(
      (d) => layout.indexOf(d.currentNamedPosition) % 2 === 0,
    )!
    const follow = dancers.find(
      (d) => layout.indexOf(d.currentNamedPosition) % 2 === 1,
    )!

    const leadPos = positionManager.get(state.formation, lead.currentNamedPosition)
    const followPos = positionManager.get(state.formation, follow.currentNamedPosition)
    const midX = (leadPos.x + followPos.x) / 2
    const midY = (leadPos.y + followPos.y) / 2
    totalMidX += midX
    totalMidY += midY
    coupleCount++

    return { lead, follow, groupName, midX, midY }
  })

  const formationCenter = {
    x: totalMidX / coupleCount,
    y: totalMidY / coupleCount,
  }

  // Compute base radius from formation center
  let totalMidRadius = 0
  for (const { midX, midY } of rawCouples) {
    totalMidRadius += Math.sqrt((midX - formationCenter.x) ** 2 + (midY - formationCenter.y) ** 2)
  }
  const baseRadius = totalMidRadius / coupleCount
  const partnerOffset = 50 * positionManager.scaleFactor

  return {
    couples: rawCouples.map(({ lead, follow, groupName }) => ({
      lead,
      follow,
      startAngle: GROUP_ANGLES[groupName] ?? 0,
      leadRadius: baseRadius - partnerOffset,
      followRadius: baseRadius + partnerOffset,
    })),
    formationCenter,
  }
}

// direction: -1 = CCW (screen: angle decreases), 1 = CW (screen: angle increases)
function facingDegreesForTravel(angle: number, direction: -1 | 1): number {
  // CCW travel direction = angle - PI/2, CW = angle + PI/2
  const mathAngle = angle + direction * (Math.PI / 2)
  return (((mathAngle * 180) / Math.PI + 270) % 360 + 360) % 360
}

async function leadAroundCircularStep(
  danceMaster: DanceMasterInstance,
  couples: CoupleCircleParams[],
  center: { x: number; y: number },
  angleFromStart: number,
  travelDirection: -1 | 1,
  beatsPerStep: number,
  snapHome: boolean,
): Promise<void> {
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const couple of couples) {
    const angle = couple.startAngle + angleFromStart

    const dancerConfigs = [
      { dancer: couple.lead, radius: couple.leadRadius },
      { dancer: couple.follow, radius: couple.followRadius },
    ]

    for (const { dancer, radius } of dancerConfigs) {
      const homePos = positionManager.get(state.formation, dancer.role)

      let tx: number
      let ty: number
      let facingDeg: number

      if (snapHome) {
        // Snap exactly to formation home position
        tx = 0
        ty = 0
        facingDeg = homePos.rotation
      } else {
        tx = center.x + radius * Math.cos(angle) - homePos.x
        ty = center.y + radius * Math.sin(angle) - homePos.y
        facingDeg = facingDegreesForTravel(angle, travelDirection)
      }

      const moveTimeline = anime.timeline({
        targets: dancer.targetId,
        duration: beatsPerStep * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      moveTimeline.add({
        translateX: tx,
        translateY: ty,
        complete: snapHome
          ? () => {
              dancer.currentNamedPosition = dancer.role
            }
          : undefined,
      })
      timelines.push(moveTimeline)

      timelines.push(makeTurnTimeline(dancer, { to: facingDeg, turn: Turns.SHORTEST, beats: beatsPerStep }))
    }
  }

  const tickerTimeline = makeTickerTimeline(beatsPerStep)
  timelines.push(tickerTimeline)

  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

export const leadAround = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Lead Around')
  headerManager.freeze()

  const { couples, formationCenter } = computeCoupleCircleParams(danceMaster)
  const beatsPerStep = 2
  const circleSteps = 6
  const anglePerCircleStep = (2 * Math.PI) / circleSteps
  const turnBeats = 4

  // Phase 1: Walk CCW full circle (6 counts)
  for (let step = 1; step <= circleSteps; step++) {
    await leadAroundCircularStep(
      danceMaster, couples, formationCenter, -step * anglePerCircleStep, -1, beatsPerStep, false,
    )
  }

  // Turn around 180° on the spot (2 counts)
  const turnTimelines: anime.AnimeTimelineInstance[] = []
  for (const couple of couples) {
    for (const dancer of [couple.lead, couple.follow]) {
      turnTimelines.push(makeTurnTimeline(dancer, { turn: Turns.RIGHT, degrees: 180, beats: turnBeats }))
    }
  }
  const turnTickerTimeline = makeTickerTimeline(turnBeats)
  turnTimelines.push(turnTickerTimeline)
  turnTimelines.forEach((t) => t.play())
  await Promise.all(turnTimelines.map((t) => t.finished))

  // Phase 2: Walk CW full circle (6 steps, no snap)
  for (let step = 1; step <= circleSteps; step++) {
    await leadAroundCircularStep(
      danceMaster, couples, formationCenter, step * anglePerCircleStep, 1, beatsPerStep, false,
    )
  }

  // Final step: move to home position and face center
  const homeBeats = 4
  const homeTimelines: anime.AnimeTimelineInstance[] = []
  const state = danceMaster.state
  for (const couple of couples) {
    for (const dancer of [couple.lead, couple.follow]) {
      const homePos = positionManager.get(state.formation, dancer.role)

      const moveTimeline = anime.timeline({
        targets: dancer.targetId,
        duration: homeBeats * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      moveTimeline.add({
        translateX: 0,
        translateY: 0,
        complete: () => {
          dancer.currentNamedPosition = dancer.role
        },
      })
      homeTimelines.push(moveTimeline)

      homeTimelines.push(makeTurnTimeline(dancer, { to: homePos.rotation, turn: Turns.SHORTEST, beats: homeBeats }))
    }
  }
  const homeTickerTimeline = makeTickerTimeline(homeBeats)
  homeTimelines.push(homeTickerTimeline)
  homeTimelines.forEach((t) => t.play())
  await Promise.all(homeTimelines.map((t) => t.finished))

  headerManager.unfreeze()
}

export const aroundTheHouseToProgress = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Dance Around')
  headerManager.freeze()

  // Phase 1: 3/4 of a regular around the house
  for (let i = 0; i < 3; i++) {
    await quarterHouse(danceMaster, Directions.RIGHT)
  }

  // Phase 2: Each dancer moves to their partner's position, facing away from center
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  const numBeats = 4

  for (const dancer of Object.values(state.dancers)) {
    const targetPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.role,
      Relationships.OPPOSITE,
    )
    const targetPos = positionManager.get(state.formation, targetPositionName)
    const homePos = positionManager.get(state.formation, dancer.role)

    const moveTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: numBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    moveTimeline.add({
      translateX: targetPos.x - homePos.x,
      translateY: targetPos.y - homePos.y,
      complete: () => {
        dancer.currentNamedPosition = targetPositionName
      },
    })
    timelines.push(moveTimeline)

    timelines.push(
      makeTurnTimeline(dancer, {
        to: headingForEndFacing(danceMaster, EndFacing.AWAY_FROM_CENTER, targetPositionName)!,
        turn: Turns.RIGHT,
        maxDegrees: 270,
        beats: numBeats,
      }),
    )
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  headerManager.unfreeze()
}

export const leadAroundHome = async (
  danceMaster: DanceMasterInstance,
  numSteps: number,
  beatsPerStep: number,
): Promise<void> => {
  headerManager.update('Lead Around Home')
  headerManager.freeze()

  // Compute circle params from current positions (e.g. after half chain, couples are opposite)
  const { couples, formationCenter } = computeCoupleCircleParams(danceMaster)

  // Walk CW for numSteps back toward home
  for (let step = 1; step <= numSteps; step++) {
    const isLast = step === numSteps
    await leadAroundCircularStep(
      danceMaster, couples, formationCenter, step * ANGLE_PER_STEP, 1, beatsPerStep, isLast,
    )
  }

  headerManager.unfreeze()
}
