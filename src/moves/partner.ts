import anime from 'animejs'
import {
  BEATS,
  Directions,
  EndFacing,
  FormationGroups,
  Formations,
  Positions,
  headerManager,
  makeTickerTimeline,
  positionManager,
} from './utils'
import type { DanceMasterInstance, Direction, EndFacingType } from '../types'

const computeEndFacingAngle = (
  danceMaster: DanceMasterInstance,
  endFacing: EndFacingType,
  positionName: string,
  defaultAngle: number,
): number => {
  const state = danceMaster.state
  const pos = positionManager.get(state.formation, positionName)
  switch (endFacing) {
    case EndFacing.CENTER:
      return pos.rotation
    case EndFacing.PARTNER: {
      const partnerPosName = danceMaster.getPositionNameFromRelationship(positionName as any, 'PARTNER')
      const partnerPos = positionManager.get(state.formation, partnerPosName)
      const dx = partnerPos.x - pos.x
      const dy = partnerPos.y - pos.y
      return ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
    }
    case EndFacing.CORNER: {
      const cornerPosName = danceMaster.getPositionNameFromRelationship(positionName as any, 'CORNER')
      const cornerPos = positionManager.get(state.formation, cornerPosName)
      const dx = cornerPos.x - pos.x
      const dy = cornerPos.y - pos.y
      return ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
    }
    case EndFacing.NO_CHANGE:
    default:
      return defaultAngle
  }
}

const BASE_ADVANCE_DISTANCE = 50

export const switchWithPartner = async (
  danceMaster: DanceMasterInstance,
  numBeats = 4,
): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update('Switch With Partner')
  const timelines: anime.AnimeTimelineInstance[] = []
  switch (state.formation) {
    case Formations.TWO_FACING_TWO:
    case Formations.EIGHT_HAND_SQUARE: {
      const groups: Record<string, typeof state.dancers[string][]> = {}
      for (const dancer of Object.values(state.dancers)) {
        const group = FormationGroups[state.formation][dancer.currentNamedPosition]
        if (!groups[group]) {
          groups[group] = []
        }
        groups[group].push(dancer)
      }

      Object.values(groups).forEach((group) => {
        const [dancer1, dancer2] = group
        const dancer1Timeline = anime.timeline({
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        const dancer2Timeline = anime.timeline({
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })

        const dancer1DesiredPosition = positionManager.get(state.formation, dancer2.currentNamedPosition)
        const dancer2DesiredPosition = positionManager.get(state.formation, dancer1.currentNamedPosition)
        const dancer1StartingPosition = positionManager.get(state.formation, dancer1.role)
        const dancer2StartingPosition = positionManager.get(state.formation, dancer2.role)

        dancer1Timeline.add({
          targets: dancer1.targetId,
          translateX: dancer1DesiredPosition.x - dancer1StartingPosition.x,
          translateY: dancer1DesiredPosition.y - dancer1StartingPosition.y,
          complete: () => {
            const tempNamedPosition = dancer1.currentNamedPosition
            const tempPosition = { ...dancer1.position }
            dancer1.currentNamedPosition = dancer2.currentNamedPosition
            dancer1.position = dancer2.position
            dancer2.currentNamedPosition = tempNamedPosition
            dancer2.position = tempPosition
          },
        })

        dancer2Timeline.add({
          targets: dancer2.targetId,
          translateX: dancer2DesiredPosition.x - dancer2StartingPosition.x,
          translateY: dancer2DesiredPosition.y - dancer2StartingPosition.y,
        })

        timelines.push(dancer1Timeline)
        timelines.push(dancer2Timeline)
      })
      break
    }
    default:
      throw new Error('invalid formation')
  }
  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const pullByPartner = async (
  danceMaster: DanceMasterInstance,
  direction: Direction = Directions.RIGHT,
  numBeats = 4,
): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update(`Pull By ${direction === Directions.RIGHT ? 'Right' : 'Left'}`)
  const timelines: anime.AnimeTimelineInstance[] = []
  // passing on right: each dancer arcs to their own right
  // passing on left: each dancer arcs to their own left
  const arcSign = direction === Directions.RIGHT ? 1 : -1
  const arcAmount = 15 * positionManager.scaleFactor

  switch (state.formation) {
    case Formations.TWO_FACING_TWO:
    case Formations.EIGHT_HAND_SQUARE: {
      const groups: Record<string, typeof state.dancers[string][]> = {}
      for (const dancer of Object.values(state.dancers)) {
        const group = FormationGroups[state.formation][dancer.currentNamedPosition]
        if (!groups[group]) {
          groups[group] = []
        }
        groups[group].push(dancer)
      }

      Object.values(groups).forEach((group) => {
        const [dancer1, dancer2] = group
        const pos1 = positionManager.get(state.formation, dancer1.currentNamedPosition)
        const pos2 = positionManager.get(state.formation, dancer2.currentNamedPosition)
        const home1 = positionManager.get(state.formation, dancer1.role)
        const home2 = positionManager.get(state.formation, dancer2.role)

        const midX = (pos1.x + pos2.x) / 2
        const midY = (pos1.y + pos2.y) / 2

        // Perpendicular to the line between partners
        const dx = pos2.x - pos1.x
        const dy = pos2.y - pos1.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        // Right-hand perpendicular of dancer1's travel direction (toward dancer2)
        const perpX = -dy / dist
        const perpY = dx / dist

        const dancer1Timeline = anime.timeline({
          targets: dancer1.targetId,
          duration: (numBeats / 2) * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        dancer1Timeline
          .add({
            translateX: midX + perpX * arcAmount * arcSign - home1.x,
            translateY: midY + perpY * arcAmount * arcSign - home1.y,
          })
          .add({
            translateX: pos2.x - home1.x,
            translateY: pos2.y - home1.y,
            complete: () => {
              const tempNamedPosition = dancer1.currentNamedPosition
              const tempPosition = { ...dancer1.position }
              dancer1.currentNamedPosition = dancer2.currentNamedPosition
              dancer1.position = dancer2.position
              dancer2.currentNamedPosition = tempNamedPosition
              dancer2.position = tempPosition
            },
          })

        const dancer2Timeline = anime.timeline({
          targets: dancer2.targetId,
          duration: (numBeats / 2) * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        // dancer2 travels opposite direction, so their right is the opposite perpendicular
        dancer2Timeline
          .add({
            translateX: midX - perpX * arcAmount * arcSign - home2.x,
            translateY: midY - perpY * arcAmount * arcSign - home2.y,
          })
          .add({
            translateX: pos1.x - home2.x,
            translateY: pos1.y - home2.y,
          })

        timelines.push(dancer1Timeline)
        timelines.push(dancer2Timeline)
      })
      break
    }
    default:
      throw new Error('invalid formation')
  }
  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const pullByCorner = async (
  danceMaster: DanceMasterInstance,
  direction: Direction = Directions.RIGHT,
  numBeats = 2,
): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update(`Pull By Corner ${direction === Directions.RIGHT ? 'Right' : 'Left'}`)
  const timelines: anime.AnimeTimelineInstance[] = []
  const arcSign = direction === Directions.RIGHT ? 1 : -1
  const arcAmount = 15 * positionManager.scaleFactor

  // Pair each dancer with their corner; track which pairs we've already processed
  const processed = new Set<string>()

  for (const dancer of Object.values(state.dancers)) {
    if (processed.has(dancer.role)) continue
    const cornerPosName = danceMaster.getPositionNameFromRelationship(
      dancer.currentNamedPosition,
      'CORNER',
    )
    const corner = Object.values(state.dancers).find(d => d.currentNamedPosition === cornerPosName)
    if (!corner) continue
    processed.add(dancer.role)
    processed.add(corner.role)

    const pos1 = positionManager.get(state.formation, dancer.currentNamedPosition)
    const pos2 = positionManager.get(state.formation, corner.currentNamedPosition)
    const home1 = positionManager.get(state.formation, dancer.role)
    const home2 = positionManager.get(state.formation, corner.role)

    const midX = (pos1.x + pos2.x) / 2
    const midY = (pos1.y + pos2.y) / 2

    const dx = pos2.x - pos1.x
    const dy = pos2.y - pos1.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    const perpX = -dy / dist
    const perpY = dx / dist

    const dancer1Timeline = anime.timeline({
      targets: dancer.targetId,
      duration: (numBeats / 2) * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    dancer1Timeline
      .add({
        translateX: midX + perpX * arcAmount * arcSign - home1.x,
        translateY: midY + perpY * arcAmount * arcSign - home1.y,
      })
      .add({
        translateX: pos2.x - home1.x,
        translateY: pos2.y - home1.y,
        complete: () => {
          const tempNamedPosition = dancer.currentNamedPosition
          const tempPosition = { ...dancer.position }
          dancer.currentNamedPosition = corner.currentNamedPosition
          dancer.position = corner.position
          corner.currentNamedPosition = tempNamedPosition
          corner.position = tempPosition
        },
      })

    const dancer2Timeline = anime.timeline({
      targets: corner.targetId,
      duration: (numBeats / 2) * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    dancer2Timeline
      .add({
        translateX: midX - perpX * arcAmount * arcSign - home2.x,
        translateY: midY - perpY * arcAmount * arcSign - home2.y,
      })
      .add({
        translateX: pos1.x - home2.x,
        translateY: pos1.y - home2.y,
      })

    timelines.push(dancer1Timeline)
    timelines.push(dancer2Timeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const fastSevensWithPartner = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Fast Sevens')
  headerManager.freeze()
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  headerManager.unfreeze()
}

export const advanceAndRetire = async (danceMaster: DanceMasterInstance): Promise<unknown[]> => {
  const state = danceMaster.state
  headerManager.update('Advance and Retire')
  const advanceDistance = BASE_ADVANCE_DISTANCE * positionManager.scaleFactor
  const timelines: anime.AnimeTimelineInstance[] = []
  switch (state.formation) {
    case Formations.TWO_FACING_TWO:
    case Formations.EIGHT_HAND_SQUARE:
      for (const dancer of Object.values(state.dancers)) {
        const timeline = anime.timeline({
          duration: 4 * BEATS,
          easing: 'linear',
          autoplay: false,
        })

        const startingPosition = positionManager.get(state.formation, dancer.role)
        const currentPosition = positionManager.get(state.formation, dancer.currentNamedPosition)
        const startingOffsetX = currentPosition.x - startingPosition.x
        const startingOffsetY = currentPosition.y - startingPosition.y

        let translateX = startingOffsetX
        let translateY = startingOffsetY

        switch (dancer.currentNamedPosition) {
          case Positions.FIRST_TOP_LEAD:
          case Positions.FIRST_TOP_FOLLOW:
            translateY += advanceDistance
            break
          case Positions.SECOND_TOP_LEAD:
          case Positions.SECOND_TOP_FOLLOW:
            translateY -= advanceDistance
            break
          case Positions.FIRST_SIDE_LEAD:
          case Positions.FIRST_SIDE_FOLLOW:
            translateX -= advanceDistance
            break
          case Positions.SECOND_SIDE_LEAD:
          case Positions.SECOND_SIDE_FOLLOW:
            translateX += advanceDistance
            break
        }

        timeline
          .add({
            targets: dancer.targetId,
            translateX,
            translateY,
          })
          .add({
            targets: dancer.targetId,
            translateX: startingOffsetX,
            translateY: startingOffsetY,
          })

        timelines.push(timeline)
      }
      break
    default:
      throw new Error('invalid formation')
  }
  const tickerTimeline = makeTickerTimeline(8)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

const turnPartnerHalfway = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
  snapToPosition = true,
): Promise<unknown[]> => {
  headerManager.update(`Turn Partner Halfway ${direction}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    const partnerPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.currentNamedPosition,
      'PARTNER',
    )
    const currentPosition = positionManager.get(state.formation, dancer.currentNamedPosition)
    const partnerPosition = positionManager.get(state.formation, partnerPositionName)

    const currentOffsets =
      snapToPosition && dancer.currentNamedPosition === dancer.role
        ? { x: 0, y: 0 }
        : dancer.getTranslation()

    const halfwayPoint = {
      x: (currentPosition.x + partnerPosition.x) / 2,
      y: (currentPosition.y + partnerPosition.y) / 2,
    }

    const desiredDistance =
      Math.sqrt(
        Math.pow(halfwayPoint.x - currentPosition.x, 2) +
          Math.pow(halfwayPoint.y - currentPosition.y, 2),
      ) / 2
    const modifier =
      desiredDistance /
      Math.sqrt(
        Math.pow(currentPosition.y - partnerPosition.y, 2) +
          Math.pow(partnerPosition.x - currentPosition.x, 2),
      )

    const pointModifier = {
      x: modifier * (currentPosition.y - partnerPosition.y),
      y: modifier * (partnerPosition.x - currentPosition.x),
    }

    const intermediatePoint = {
      x:
        direction === Directions.RIGHT
          ? halfwayPoint.x - pointModifier.x
          : halfwayPoint.x + pointModifier.x,
      y:
        direction === Directions.RIGHT
          ? halfwayPoint.y - pointModifier.y
          : halfwayPoint.y + pointModifier.y,
    }

    const timeline = anime.timeline({
      targets: dancer.targetId,
      duration: 1 * BEATS,
      easing: 'linear',
      autoplay: false,
      complete: () => {
        dancer.currentNamedPosition = partnerPositionName
      },
    })

    const intermediateTranslateX = currentOffsets.x + (intermediatePoint.x - currentPosition.x)
    const intermediateTranslateY = currentOffsets.y + (intermediatePoint.y - currentPosition.y)

    const endTranslateX = currentOffsets.x + (partnerPosition.x - currentPosition.x)
    const endTranslateY = currentOffsets.y + (partnerPosition.y - currentPosition.y)

    timeline
      .add({
        translateX: intermediateTranslateX,
        translateY: intermediateTranslateY,
      })
      .add({
        translateX: endTranslateX,
        translateY: endTranslateY,
      })

    timelines.push(timeline)

    // Compute target facing angle
    // Default: face the person you swapped with (they're now at your old position)
    const fdx = currentPosition.x - partnerPosition.x
    const fdy = currentPosition.y - partnerPosition.y
    const defaultFacing = ((Math.atan2(fdy, fdx) * 180) / Math.PI + 270) % 360
    const targetDeg = computeEndFacingAngle(danceMaster, endFacing, partnerPositionName, defaultFacing)
    // Bias rotation in the turn direction, but cap at 270° to prevent full spins
    let currentRot = ((dancer.currentPose.rotation % 360) + 360) % 360
    let diff = targetDeg - currentRot
    if (direction === Directions.RIGHT) {
      if (diff <= 0) diff += 360
      if (diff > 270) diff -= 360
    } else {
      if (diff >= 0) diff -= 360
      if (diff < -270) diff += 360
    }
    const newRotation = dancer.currentPose.rotation + diff
    const arrowTimeline = anime.timeline({
      duration: 2 * BEATS,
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
  const tickerTimeline = makeTickerTimeline(2)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const swingPartner = async (
  danceMaster: DanceMasterInstance,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
): Promise<void> => {
  headerManager.update('Swing Partner')
  headerManager.freeze()
  await turnPartnerHalfway(danceMaster, Directions.RIGHT)
  await turnPartnerHalfway(danceMaster, Directions.RIGHT)
  await turnPartnerHalfway(danceMaster, Directions.RIGHT)
  await turnPartnerHalfway(danceMaster, Directions.RIGHT, endFacing)
  headerManager.unfreeze()
}

export const swingPartnerEndFacingCenter = async (danceMaster: DanceMasterInstance): Promise<void> => {
  return swingPartner(danceMaster, EndFacing.CENTER)
}

const turnCornerHalfway = async (
  danceMaster: DanceMasterInstance,
  direction: Direction,
  endFacing: EndFacingType = EndFacing.NO_CHANGE,
  snapToPosition = true,
): Promise<unknown[]> => {
  headerManager.update(`Turn Corner Halfway ${direction}`)
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    const cornerPositionName = danceMaster.getPositionNameFromRelationship(
      dancer.currentNamedPosition,
      'CORNER',
    )
    const currentPosition = positionManager.get(state.formation, dancer.currentNamedPosition)
    const cornerPosition = positionManager.get(state.formation, cornerPositionName)

    const currentOffsets =
      snapToPosition && dancer.currentNamedPosition === dancer.role
        ? { x: 0, y: 0 }
        : dancer.getTranslation()

    const halfwayPoint = {
      x: (currentPosition.x + cornerPosition.x) / 2,
      y: (currentPosition.y + cornerPosition.y) / 2,
    }

    const desiredDistance =
      Math.sqrt(
        Math.pow(halfwayPoint.x - currentPosition.x, 2) +
          Math.pow(halfwayPoint.y - currentPosition.y, 2),
      ) / 2
    const modifier =
      desiredDistance /
      Math.sqrt(
        Math.pow(currentPosition.y - cornerPosition.y, 2) +
          Math.pow(cornerPosition.x - currentPosition.x, 2),
      )

    const pointModifier = {
      x: modifier * (currentPosition.y - cornerPosition.y),
      y: modifier * (cornerPosition.x - currentPosition.x),
    }

    const intermediatePoint = {
      x:
        direction === Directions.RIGHT
          ? halfwayPoint.x - pointModifier.x
          : halfwayPoint.x + pointModifier.x,
      y:
        direction === Directions.RIGHT
          ? halfwayPoint.y - pointModifier.y
          : halfwayPoint.y + pointModifier.y,
    }

    const timeline = anime.timeline({
      targets: dancer.targetId,
      duration: 1 * BEATS,
      easing: 'linear',
      autoplay: false,
      complete: () => {
        dancer.currentNamedPosition = cornerPositionName
      },
    })

    const intermediateTranslateX = currentOffsets.x + (intermediatePoint.x - currentPosition.x)
    const intermediateTranslateY = currentOffsets.y + (intermediatePoint.y - currentPosition.y)

    const endTranslateX = currentOffsets.x + (cornerPosition.x - currentPosition.x)
    const endTranslateY = currentOffsets.y + (cornerPosition.y - currentPosition.y)

    timeline
      .add({
        translateX: intermediateTranslateX,
        translateY: intermediateTranslateY,
      })
      .add({
        translateX: endTranslateX,
        translateY: endTranslateY,
      })

    timelines.push(timeline)

    const fdx = currentPosition.x - cornerPosition.x
    const fdy = currentPosition.y - cornerPosition.y
    const defaultFacing = ((Math.atan2(fdy, fdx) * 180) / Math.PI + 270) % 360
    const targetDeg = computeEndFacingAngle(danceMaster, endFacing, cornerPositionName, defaultFacing)
    // Bias rotation in the turn direction, but cap at 270° to prevent full spins
    let currentRot = ((dancer.currentPose.rotation % 360) + 360) % 360
    let diff = targetDeg - currentRot
    if (direction === Directions.RIGHT) {
      if (diff <= 0) diff += 360
      if (diff > 270) diff -= 360
    } else {
      if (diff >= 0) diff -= 360
      if (diff < -270) diff += 360
    }
    const newRotation = dancer.currentPose.rotation + diff
    const arrowTimeline = anime.timeline({
      duration: 2 * BEATS,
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
  const tickerTimeline = makeTickerTimeline(2)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const turnCornerHalfwayByTheRight = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnCornerHalfway(danceMaster, Directions.RIGHT, endFacing)
export const turnCornerHalfwayByTheLeft = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnCornerHalfway(danceMaster, Directions.LEFT, endFacing)

export const turnPartnerHalfwayByTheRight = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Directions.RIGHT, endFacing)
export const turnPartnerHalfwayByTheRightEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Directions.RIGHT, EndFacing.CENTER)
export const turnPartnerHalfwayByTheLeft = (danceMaster: DanceMasterInstance, endFacing: EndFacingType = EndFacing.NO_CHANGE): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Directions.LEFT, endFacing)
export const turnPartnerHalfwayByTheLeftEndFacingCenter = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnPartnerHalfway(danceMaster, Directions.LEFT, EndFacing.CENTER)
export const fastSwitchWithPartner = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  switchWithPartner(danceMaster, 2)
