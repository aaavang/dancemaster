import anime from 'animejs'
import { BEATS, DancerLayouts, FormationGroups, Group, Turns } from '../../enums'
import { positionManager } from '../core/positions'
import { makeTickerTimeline } from '../core/ticker'
import { makeTurnTimeline } from '../core/turn'
import type { DanceMasterInstance, Dancer } from '../../types'

// --- Lead Around: partners walk side-by-side in concentric circles ---
// Leads trace the inner circle, follows the outer circle.

interface CoupleCircleParams {
  lead: Dancer
  follow: Dancer
  startAngle: number
  leadRadius: number
  followRadius: number
}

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

export function computeCoupleCircleParams(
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

export async function leadAroundCircularStep(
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
