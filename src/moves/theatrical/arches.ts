import anime from 'animejs'
import { BEATS, DancerLayouts, FormationGroups, Formations, Group, Turns } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { inParts } from '../core/parts'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { makeTickerTimeline } from '../core/ticker'
import { headingBetween, makeTurnTimeline } from '../core/turn'
import type { Dancer, GroupName, Position } from '../../types'

export const archesTopsLeft = async (): Promise<void> =>
  archesCore('Arches Tops Left', [[Group.FIRST_SIDE, Group.TOP], [Group.SECOND_SIDE, Group.BOTTOM]])

export const archesTopsRight = async (): Promise<void> =>
  archesCore('Arches Tops Right', [[Group.SECOND_SIDE, Group.TOP], [Group.FIRST_SIDE, Group.BOTTOM]])

const archesCore = (label: string, swapPairs: [GroupName, GroupName][]): Promise<void> => inParts(label, async (part) => {
  const state = getDanceMaster().state

  // Build groups by formation group name
  const groups: Record<string, typeof state.dancers[string][]> = {}
  for (const dancer of Object.values(state.dancers)) {
    const group = FormationGroups[state.formation][dancer.currentNamedPosition]
    if (!groups[group]) groups[group] = []
    groups[group].push(dancer)
  }

  const layout = DancerLayouts[state.formation]

  // Pre-compute plan for each dancer
  type Plan = {
    dancer: Dancer
    isTop: boolean
    startPosName: Position
    oppOtherPosName: Position  // opposite-role in other couple
    sameOtherPosName: Position // same-role in other couple
    oppHomePosName: Position   // opposite-role in own couple
  }

  const plans: Plan[] = []

  for (const [sideGroup, topGroup] of swapPairs) {
    const topDancers = groups[topGroup] || []
    const sideDancers = groups[sideGroup] || []

    for (const dancer of [...topDancers, ...sideDancers]) {
      const isTop = topDancers.includes(dancer)
      const myParity = layout.indexOf(dancer.currentNamedPosition) % 2
      const oppParity = myParity === 0 ? 1 : 0

      const otherGroup = isTop ? sideDancers : topDancers
      const myGroup = isTop ? topDancers : sideDancers

      const oppInOther = otherGroup.find(d => layout.indexOf(d.currentNamedPosition) % 2 === oppParity)
      const sameInOther = otherGroup.find(d => layout.indexOf(d.currentNamedPosition) % 2 === myParity)
      const oppAtHome = myGroup.find(d => layout.indexOf(d.currentNamedPosition) % 2 === oppParity)
      if (!oppInOther || !sameInOther || !oppAtHome) continue

      plans.push({
        dancer,
        isTop,
        startPosName: dancer.currentNamedPosition,
        oppOtherPosName: oppInOther.currentNamedPosition,
        sameOtherPosName: sameInOther.currentNamedPosition,
        oppHomePosName: oppAtHome.currentNamedPosition,
      })
    }
  }

  // Helper: animate all dancers to targets over numBeats
  const runStep = async (
    moves: Array<{
      dancer: Dancer
      targetX: number
      targetY: number
      posName?: Position
      rotate?: boolean
      faceX?: number
      faceY?: number
    }>,
    numBeats: number,
  ): Promise<void> => {
    const timelines: anime.AnimeTimelineInstance[] = []
    for (const move of moves) {
      const homePos = positionManager.get(state.formation, move.dancer.role)
      const tl = anime.timeline({
        targets: move.dancer.targetId,
        duration: numBeats * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      const capturedPosName = move.posName
      tl.add({
        translateX: move.targetX - homePos.x,
        translateY: move.targetY - homePos.y,
        complete: capturedPosName
          ? () => { move.dancer.currentNamedPosition = capturedPosName }
          : undefined,
      })
      timelines.push(tl)

      // Rotate to face a named position (face center from new spot)
      if (move.rotate && move.posName) {
        const targetRot = positionManager.get(state.formation, move.posName).rotation
        timelines.push(makeTurnTimeline(move.dancer, { to: targetRot, turn: Turns.SHORTEST, beats: numBeats }))
      }

      // Rotate to face toward a specific point
      if (move.faceX !== undefined && move.faceY !== undefined) {
        const startPos = positionManager.get(state.formation, move.dancer.currentNamedPosition)
        const targetDeg = headingBetween(startPos, { x: move.faceX, y: move.faceY })
        timelines.push(makeTurnTimeline(move.dancer, { to: targetDeg, turn: Turns.SHORTEST, beats: numBeats }))
      }
    }
    const ticker = makeTickerTimeline(numBeats)
    timelines.push(ticker)
    timelines.forEach(t => t.play())
    await Promise.all(timelines.map(t => t.finished))
  }

  // Offset a target perpendicular to travel direction:
  // lead curves to their left, follow curves to their right (they spread apart)
  const curveAmount = 40 * positionManager.scaleFactor
  const curveTarget = (
    startPos: { x: number; y: number },
    targetPos: { x: number; y: number },
    isLead: boolean,
  ) => {
    const dx = targetPos.x - startPos.x
    const dy = targetPos.y - startPos.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    // Lead left = (dy, -dx), Follow right = (-dy, dx) in screen coords
    const perpX = isLead ? dy / dist : -dy / dist
    const perpY = isLead ? -dx / dist : dx / dist
    return {
      x: targetPos.x + perpX * curveAmount,
      y: targetPos.y + perpY * curveAmount,
    }
  }

  // Step 1: Advance (4 counts)
  // Tops go outside: curve away from partner (lead left, follow right)
  // Sides go inside: curve toward partner (lead right, follow left)
  // Everyone rotates to face the opposite-role position they're targeting
  await part('advance', () => runStep(plans.map(p => {
    const oppOtherPos = positionManager.get(state.formation, p.oppOtherPosName)
    const startPos = positionManager.get(state.formation, p.startPosName)
    const isLead = layout.indexOf(p.dancer.currentNamedPosition) % 2 === 0
    // Tops outside (away from partner), sides inside (toward partner)
    const curved = curveTarget(startPos, oppOtherPos, p.isTop ? isLead : !isLead)
    return { dancer: p.dancer, targetX: curved.x, targetY: curved.y, faceX: oppOtherPos.x, faceY: oppOtherPos.y }
  }), 4))

  // Step 2: Turn into place (4 counts)
  // Everyone turns from near opposite-role position into same-role position, facing center
  await part('turnIntoPlace', () => runStep(plans.map(p => {
    const sameOtherPos = positionManager.get(state.formation, p.sameOtherPosName)
    return {
      dancer: p.dancer,
      targetX: sameOtherPos.x,
      targetY: sameOtherPos.y,
      posName: p.sameOtherPosName,
      rotate: true,
    }
  }), 4))

  // Step 3: Advance back (4 counts)
  // Tops go inside: curve toward partner (lead right, follow left)
  // Sides go outside: curve away from partner (lead left, follow right)
  // Everyone rotates to face the opposite-role home position they're targeting
  await part('advanceBack', () => runStep(plans.map(p => {
    const oppHomePos = positionManager.get(state.formation, p.oppHomePosName)
    const currentPos = positionManager.get(state.formation, p.sameOtherPosName)
    const isLead = layout.indexOf(p.dancer.currentNamedPosition) % 2 === 0
    // Tops inside (toward partner), sides outside (away from partner)
    const curved = curveTarget(currentPos, oppHomePos, p.isTop ? !isLead : isLead)
    return { dancer: p.dancer, targetX: curved.x, targetY: curved.y, faceX: oppHomePos.x, faceY: oppHomePos.y }
  }), 4))

  // Step 4: Turn into home (4 counts)
  // Everyone turns from near opposite-role home into their actual home position, facing center
  await part('turnHome', () => runStep(plans.map(p => {
    const homePos = positionManager.get(state.formation, p.startPosName)
    return {
      dancer: p.dancer,
      targetX: homePos.x,
      targetY: homePos.y,
      posName: p.startPosName,
      rotate: true,
    }
  }), 4))
})

declareFormation([archesTopsLeft, archesTopsRight], Formations.EIGHT_HAND_SQUARE)
