import anime from 'animejs'
import {
  BEATS,
  DancerLayouts,
  Directions,
  EndFacing,
  headerManager,
  makeTickerTimeline,
  positionManager,
} from './utils'
import type { DancerLayout, DanceMasterInstance, Direction, EndFacingType, Position } from '../types'

function computeArcIntermediatePoint(
  currentPos: { x: number; y: number },
  targetPos: { x: number; y: number },
  arcDirection: Direction,
): { x: number; y: number } {
  const halfwayPoint = {
    x: (currentPos.x + targetPos.x) / 2,
    y: (currentPos.y + targetPos.y) / 2,
  }

  const desiredDistance =
    Math.sqrt(
      Math.pow(halfwayPoint.x - currentPos.x, 2) +
        Math.pow(halfwayPoint.y - currentPos.y, 2),
    ) / 2
  const denominator = Math.sqrt(
    Math.pow(currentPos.y - targetPos.y, 2) +
      Math.pow(targetPos.x - currentPos.x, 2),
  )

  if (denominator === 0) return halfwayPoint

  const modifier = desiredDistance / denominator

  const pointModifier = {
    x: modifier * (currentPos.y - targetPos.y),
    y: modifier * (targetPos.x - currentPos.x),
  }

  return {
    x:
      arcDirection === Directions.RIGHT
        ? halfwayPoint.x - pointModifier.x
        : halfwayPoint.x + pointModifier.x,
    y:
      arcDirection === Directions.RIGHT
        ? halfwayPoint.y - pointModifier.y
        : halfwayPoint.y + pointModifier.y,
  }
}

const chain = async (
  danceMaster: DanceMasterInstance,
  numSteps: number,
  beatsPerStep = 2,
  reverse = false,
  endFacing: EndFacingType = EndFacing.PARTNER,
): Promise<void> => {
  const state = danceMaster.state
  const halfBeatDuration = beatsPerStep / 2
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    const isLead = danceMaster.isLead(dancer.role)
    const advanceDirection = reverse
      ? (isLead ? Directions.LEFT : Directions.RIGHT)
      : (isLead ? Directions.RIGHT : Directions.LEFT)
    const homePosition = positionManager.get(state.formation, dancer.role)

    // Pre-compute all positions through the chain
    let currentPosName: Position = dancer.currentNamedPosition
    const stepPositions: Position[] = []
    for (let step = 0; step < numSteps; step++) {
      const nextPosName = danceMaster.getNextPosition(advanceDirection, currentPosName)
      stepPositions.push(nextPosName)
      currentPosName = nextPosName
    }

    // Build one continuous movement timeline
    const finalPosName = stepPositions[stepPositions.length - 1]
    const moveTl = anime.timeline({
      targets: dancer.targetId,
      duration: halfBeatDuration * BEATS,
      easing: 'linear',
      autoplay: false,
      complete: () => {
        dancer.currentNamedPosition = finalPosName as Position
      },
    })

    let prevPosName = dancer.currentNamedPosition
    for (let step = 0; step < numSteps; step++) {
      const arcDirection = step % 2 === 0 ? Directions.RIGHT : Directions.LEFT
      const currentPos = positionManager.get(state.formation, prevPosName)
      const nextPos = positionManager.get(state.formation, stepPositions[step])
      const intermediatePoint = computeArcIntermediatePoint(currentPos, nextPos, arcDirection)

      moveTl.add({
        translateX: intermediatePoint.x - homePosition.x,
        translateY: intermediatePoint.y - homePosition.y,
      })
      moveTl.add({
        translateX: nextPos.x - homePosition.x,
        translateY: nextPos.y - homePosition.y,
      })

      prevPosName = stepPositions[step]
    }
    timelines.push(moveTl)

    // Build one continuous rotation timeline
    const arrowTl = anime.timeline({
      duration: beatsPerStep * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    let runningRot = dancer.currentPose.rotation
    for (let step = 0; step < numSteps; step++) {
      const nextPosName = stepPositions[step]
      const nextPos = positionManager.get(state.formation, nextPosName)
      const isLastStep = step === numSteps - 1

      let targetAngle: number
      if (!isLastStep) {
        // Face the next person in chain direction
        const lookAtPos = positionManager.get(state.formation, stepPositions[step + 1])
        const dx = lookAtPos.x - nextPos.x
        const dy = lookAtPos.y - nextPos.y
        targetAngle = ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
      } else {
        // Last step: face based on endFacing
        switch (endFacing) {
          case EndFacing.CENTER:
            targetAngle = nextPos.rotation
            break
          case EndFacing.CORNER: {
            const cornerPosName = danceMaster.getPositionNameFromRelationship(nextPosName, 'CORNER')
            const cornerPos = positionManager.get(state.formation, cornerPosName)
            const dx = cornerPos.x - nextPos.x
            const dy = cornerPos.y - nextPos.y
            targetAngle = ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
            break
          }
          case EndFacing.NO_CHANGE:
            targetAngle = ((runningRot % 360) + 360) % 360
            break
          case EndFacing.PARTNER:
          default: {
            const partnerPosName = danceMaster.getNextPosition(advanceDirection, nextPosName)
            const partnerPos = positionManager.get(state.formation, partnerPosName)
            const dx = partnerPos.x - nextPos.x
            const dy = partnerPos.y - nextPos.y
            targetAngle = ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
            break
          }
        }
      }

      let currentNorm = ((runningRot % 360) + 360) % 360
      let diff = targetAngle - currentNorm
      if (diff > 180) diff -= 360
      if (diff < -180) diff += 360
      runningRot += diff

      const capturedRot = runningRot
      arrowTl.add({
        targets: dancer.arrowId,
        rotate: capturedRot,
        complete: isLastStep
          ? () => {
              const normalized = ((capturedRot % 360) + 360) % 360
              dancer.currentPose.rotation = normalized
              // Sync DOM so next move's anime.js starts from normalized value
              const el = document.querySelector(dancer.arrowId) as HTMLElement
              if (el) el.style.transform = `rotate(${normalized}deg)`
            }
          : () => { dancer.currentPose.rotation = capturedRot },
      })
    }
    timelines.push(arrowTl)
  }

  const totalBeats = numSteps * beatsPerStep
  const tickerTimeline = makeTickerTimeline(totalBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  await Promise.all(timelines.map((timeline) => timeline.finished))
}

export const fullChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]
  await chain(danceMaster, layout.length, 2, false, endFacing)
  headerManager.unfreeze()
}

export const halfChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Half Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]
  await chain(danceMaster, layout.length / 2, 2, false, endFacing)
  headerManager.unfreeze()
}

export const reverseHalfChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Reverse Half Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]
  await chain(danceMaster, layout.length / 2, 2, true, endFacing)
  headerManager.unfreeze()
}

export const reverseFullChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Reverse Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]
  await chain(danceMaster, layout.length, 2, true, endFacing)
  headerManager.unfreeze()
}

export const fullChainInBeats = async (danceMaster: DanceMasterInstance, totalBeats: number, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]
  await chain(danceMaster, layout.length, totalBeats / layout.length, false, endFacing)
  headerManager.unfreeze()
}
