import anime from 'animejs'
import {
  BEATS,
  DancerLayouts,
  Directions,
  EndFacing,
  Turns,
  headerManager,
  makeTickerTimeline,
  positionManager,
} from './utils'
import { headingBetween, headingForEndFacing, makeTurnTimeline } from './turn'
import type { TurnSpec } from './turn'
import type { DanceMasterInstance, Direction, EndFacingType, Position } from '../types'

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
        dancer.currentNamedPosition = finalPosName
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

    // Look at the next person in the chain after every step, then settle on the end facing
    const turns: TurnSpec[] = stepPositions.map((position, step) => {
      const isLastStep = step === numSteps - 1
      const heading = isLastStep
        ? headingForEndFacing(danceMaster, endFacing, position)
        : headingBetween(
            positionManager.get(state.formation, position),
            positionManager.get(state.formation, stepPositions[step + 1]),
          )
      return heading === null
        ? { turn: Turns.RIGHT, degrees: 0, beats: beatsPerStep }
        : { to: heading, turn: Turns.SHORTEST, beats: beatsPerStep }
    })
    timelines.push(makeTurnTimeline(dancer, turns))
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
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length, 2, false, endFacing)
  headerManager.unfreeze()
}

export const halfChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Half Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length / 2, 2, false, endFacing)
  headerManager.unfreeze()
}

export const reverseHalfChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Reverse Half Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length / 2, 2, true, endFacing)
  headerManager.unfreeze()
}

export const reverseFullChain = async (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Reverse Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length, 2, true, endFacing)
  headerManager.unfreeze()
}

export const fullChainInBeats = async (danceMaster: DanceMasterInstance, totalBeats: number, endFacing: EndFacingType = EndFacing.PARTNER): Promise<void> => {
  headerManager.update('Full Chain')
  headerManager.freeze()
  const layout = DancerLayouts[danceMaster.state.formation]
  await chain(danceMaster, layout.length, totalBeats / layout.length, false, endFacing)
  headerManager.unfreeze()
}
