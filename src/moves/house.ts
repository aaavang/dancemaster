import anime from 'animejs'
import {
  BEATS,
  DancerLayouts,
  Directions,
  EndFacing,
  FormationGroups,
  calculateAngleAndRotation,
  headerManager,
  makeTickerTimeline,
  positionManager,
} from './utils'
import type { Dancer, DancerLayout, DanceMasterInstance, Direction, EndFacingType, Position } from '../types'

export const quarterHouse = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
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
        (DancerLayouts[state.formation as DancerLayout] as readonly string[]).indexOf(dancer.currentNamedPosition) % 2 === 0,
    )!
    const follow = group.find(
      (dancer) =>
        (DancerLayouts[state.formation as DancerLayout] as readonly string[]).indexOf(dancer.currentNamedPosition) % 2 === 1,
    )!

    const timeline = anime.timeline({
      duration: 2 * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    const leadArrowTimeline = anime.timeline({
      targets: lead.arrowId,
      duration: 2 * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    const followArrowTimeline = anime.timeline({
      targets: follow.arrowId,
      duration: 2 * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    let leadsMoving = direction === Directions.RIGHT
    for (let i = 0; i < 2; ++i) {
      const movingDancer = leadsMoving ? lead : follow
      const partner = leadsMoving ? follow : lead
      const movingTimeline = leadsMoving ? leadArrowTimeline : followArrowTimeline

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

      let intermediateStartPosition: string
      let intermediateTargetPosition: string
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

      const intermediateAngleAndRotation = calculateAngleAndRotation(
        state,
        movingDancer.currentPose.rotation,
        intermediateStartPosition as Position,
        intermediateTargetPosition as Position,
        direction,
        movingDancer,
      )

      movingTimeline.add({
        targets: movingDancer.arrowId,
        rotate: intermediateAngleAndRotation.rotation,
        complete: () => {
          movingDancer.currentPose.rotation = intermediateAngleAndRotation.rotation
        },
      })

      let finalRotation: number
      if (endFacing !== EndFacing.NO_CHANGE) {
        let targetAngle: number
        const nextPos = positionManager.get(state.formation, nextPositionName)
        switch (endFacing) {
          case EndFacing.CENTER:
            targetAngle = nextPos.rotation
            break
          case EndFacing.CORNER: {
            const cornerPosName = danceMaster.getPositionNameFromRelationship(nextPositionName, 'CORNER')
            const cornerPos = positionManager.get(state.formation, cornerPosName)
            const dx = cornerPos.x - nextPos.x
            const dy = cornerPos.y - nextPos.y
            targetAngle = ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
            break
          }
          case EndFacing.PARTNER:
          default: {
            const partnerNextPos = positionManager.get(state.formation, partnerNextPositionName)
            const dx = partnerNextPos.x - nextPos.x
            const dy = partnerNextPos.y - nextPos.y
            targetAngle = ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
            break
          }
        }
        let currentNorm = ((intermediateAngleAndRotation.rotation % 360) + 360) % 360
        let diff = targetAngle - currentNorm
        if (diff > 180) diff -= 360
        if (diff < -180) diff += 360
        finalRotation = intermediateAngleAndRotation.rotation + diff
      } else {
        const finalAngleAndRotation = calculateAngleAndRotation(
          state,
          intermediateAngleAndRotation.rotation,
          nextPositionName as Position,
          partnerNextPositionName as Position,
          direction,
          movingDancer,
        )
        finalRotation = finalAngleAndRotation.rotation
      }

      movingTimeline.add({
        rotate: finalRotation,
        complete: () => {
          movingDancer.currentPose.rotation = finalRotation
        },
      })

      leadsMoving = !leadsMoving
    }
    timelines.push(timeline)
    timelines.push(leadArrowTimeline)
    timelines.push(followArrowTimeline)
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
    danceMaster.normalizeDancerRotations()
  }
  headerManager.unfreeze()
}

export const seeSaw = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('See Saw')
  headerManager.freeze()
  for (let i = 0; i < 4; i++) {
    const isLast = i === 3
    await quarterHouse(danceMaster, Directions.LEFT, isLast ? EndFacing.CENTER : EndFacing.NO_CHANGE)
    danceMaster.normalizeDancerRotations()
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
  'TOP': -Math.PI / 2,
  '1st SIDE': 0,
  'BOTTOM': Math.PI / 2,
  '2nd SIDE': Math.PI,
}

interface CoupleCircleResult {
  couples: CoupleCircleParams[]
  formationCenter: { x: number; y: number }
}

function computeCoupleCircleParams(
  danceMaster: DanceMasterInstance,
): CoupleCircleResult {
  const state = danceMaster.state
  const layout = DancerLayouts[state.formation as DancerLayout] as readonly string[]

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

export function shortestRotation(fromRotation: number, targetDegrees: number, direction?: Direction): number {
  let currentRot = ((fromRotation % 360) + 360) % 360
  let diff = targetDegrees - currentRot
  if (direction === Directions.RIGHT) {
    if (diff <= 0) diff += 360
    if (diff > 270) diff -= 360 // fall back to shortest
  } else if (direction === Directions.LEFT) {
    if (diff >= 0) diff -= 360
    if (diff < -270) diff += 360 // fall back to shortest
  } else {
    if (diff > 180) diff -= 360
    if (diff < -180) diff += 360
  }
  return fromRotation + diff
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
      })
      timelines.push(moveTimeline)

      const newRotation = shortestRotation(dancer.currentPose.rotation,facingDeg)
      const arrowTimeline = anime.timeline({
        duration: beatsPerStep * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      arrowTimeline.add({
        targets: dancer.arrowId,
        rotate: newRotation,
        complete: () => {
          dancer.currentPose.rotation = newRotation
        },
      })
      timelines.push(arrowTimeline)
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
      const newRotation = dancer.currentPose.rotation + 180
      const arrowTimeline = anime.timeline({
        duration: turnBeats * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      arrowTimeline.add({
        targets: dancer.arrowId,
        rotate: newRotation,
        complete: () => {
          dancer.currentPose.rotation = newRotation
        },
      })
      turnTimelines.push(arrowTimeline)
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
      })
      homeTimelines.push(moveTimeline)

      const facingDeg = homePos.rotation
      const newRotation = shortestRotation(dancer.currentPose.rotation,facingDeg)
      const arrowTimeline = anime.timeline({
        duration: homeBeats * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      arrowTimeline.add({
        targets: dancer.arrowId,
        rotate: newRotation,
        complete: () => {
          dancer.currentPose.rotation = newRotation
        },
      })
      homeTimelines.push(arrowTimeline)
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
    danceMaster.normalizeDancerRotations()
  }

  // Phase 2: Each dancer moves to their partner's position, facing away from center
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  const numBeats = 4

  for (const dancer of Object.values(state.dancers)) {
    const targetPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.role,
      'OPPOSITE',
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

    // Face away from center
    const awayRotation = (targetPos.rotation + 180) % 360
    const newRotation = shortestRotation(dancer.currentPose.rotation, awayRotation, Directions.RIGHT)

    const arrowTimeline = anime.timeline({
      duration: numBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    arrowTimeline.add({
      targets: dancer.arrowId,
      rotate: newRotation,
      complete: () => {
        dancer.currentPose.rotation = newRotation
      },
    })
    timelines.push(arrowTimeline)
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
