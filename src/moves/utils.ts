import anime from 'animejs'
import { headerManager } from '../header'
import {
  BEATS,
  Directions,
  FormationGroups,
  Formations,
  Positions,
} from '../enums'
import type { Dancer, DanceMasterState, Direction, Point, Position, Pose } from '../types'

export const HEADER_OFFSET = 100
export const INNER_CIRCLE_OFFSET = 100

export const TABLE_SIZE = 300
export const TABLE_MARGIN = 20
// Chair center as fraction of image size from each edge
const CHAIR_FRACTION = 0.12

export class PositionManager {
  private _center: Point = { x: 0, y: 0 }
  private _formations: Record<string, Record<string, Pose>> = {}
  private _chairPositions: Record<string, Pose> = {}
  private _scaleFactor: number = 1

  get center(): Point {
    return this._center
  }

  get scaleFactor(): number {
    return this._scaleFactor
  }

  get(formation: string, position: string): Pose {
    return this._chairPositions[position] || this._formations[formation][position]
  }

  getChair(seat: string): Pose {
    return this._chairPositions[seat]
  }

  get chairPositions(): Record<string, Pose> {
    return this._chairPositions
  }

  recalculate(width: number, height: number): void {
    const sf = Math.max(0.35, Math.min(width / 1024, height / 768, 1))
    this._scaleFactor = sf
    document.documentElement.style.setProperty('--dance-scale', String(sf))

    this._center = {
      x: width / 2,
      y: height / 2,
    }

    const center = this._center

    this._formations = {
      [Formations.EIGHT_HAND_SQUARE]: {
        [Positions.FIRST_TOP_FOLLOW]: {
          x: center.x - 125 * sf,
          y: center.y - 250 * sf,
          rotation: 0,
        },
        [Positions.FIRST_TOP_LEAD]: {
          x: center.x + 25 * sf,
          y: center.y - 250 * sf,
          rotation: 0,
        },
        [Positions.SECOND_TOP_FOLLOW]: {
          x: center.x + 25 * sf,
          y: center.y + 150 * sf,
          rotation: 180,
        },
        [Positions.SECOND_TOP_LEAD]: {
          x: center.x - 125 * sf,
          y: center.y + 150 * sf,
          rotation: 180,
        },
        [Positions.FIRST_SIDE_LEAD]: {
          x: center.x + 150 * sf,
          y: center.y + 25 * sf,
          rotation: 90,
        },
        [Positions.FIRST_SIDE_FOLLOW]: {
          x: center.x + 150 * sf,
          y: center.y - 125 * sf,
          rotation: 90,
        },
        [Positions.SECOND_SIDE_LEAD]: {
          x: center.x - 250 * sf,
          y: center.y - 125 * sf,
          rotation: 270,
        },
        [Positions.SECOND_SIDE_FOLLOW]: {
          x: center.x - 250 * sf,
          y: center.y + 25 * sf,
          rotation: 270,
        },
      },
      [Formations.TWO_FACING_TWO]: {
        [Positions.FIRST_TOP_FOLLOW]: {
          x: center.x - 125 * sf,
          y: center.y - 150 * sf,
          rotation: 0,
        },
        [Positions.FIRST_TOP_LEAD]: {
          x: center.x + 25 * sf,
          y: center.y - 150 * sf,
          rotation: 0,
        },
        [Positions.SECOND_TOP_FOLLOW]: {
          x: center.x + 25 * sf,
          y: center.y + 50 * sf,
          rotation: 180,
        },
        [Positions.SECOND_TOP_LEAD]: {
          x: center.x - 125 * sf,
          y: center.y + 50 * sf,
          rotation: 180,
        },
        [Positions.FIRST_SIDE_LEAD]: {
          x: center.x + 50 * sf,
          y: center.y + 25 * sf,
          rotation: 90,
        },
        [Positions.FIRST_SIDE_FOLLOW]: {
          x: center.x + 50 * sf,
          y: center.y - 125 * sf,
          rotation: 90,
        },
        [Positions.SECOND_SIDE_LEAD]: {
          x: center.x - 150 * sf,
          y: center.y - 125 * sf,
          rotation: 270,
        },
        [Positions.SECOND_SIDE_FOLLOW]: {
          x: center.x - 150 * sf,
          y: center.y + 25 * sf,
          rotation: 270,
        },
      },
    }

    // Chair positions around the table in the upper-right corner
    const tableScaled = TABLE_SIZE * sf
    const tableX = width - TABLE_MARGIN - tableScaled // left edge of table container
    const tableY = TABLE_MARGIN                       // top edge of table container
    const tableCenterX = tableX + tableScaled / 2
    const tableCenterY = tableY + tableScaled / 2
    const dancerOffset = 50 * sf // half the dancer element size, to center on chair

    this._chairPositions = {
      [Positions.TABLE_TOP_CHAIR]: {
        x: tableCenterX - dancerOffset,
        y: tableY + tableScaled * CHAIR_FRACTION - dancerOffset,
        rotation: 0,
      },
      [Positions.TABLE_BOTTOM_CHAIR]: {
        x: tableCenterX - dancerOffset,
        y: tableY + tableScaled * (1 - CHAIR_FRACTION) - dancerOffset,
        rotation: 180,
      },
      [Positions.TABLE_LEFT_CHAIR]: {
        x: tableX + tableScaled * CHAIR_FRACTION - dancerOffset,
        y: tableCenterY - dancerOffset,
        rotation: 270,
      },
      [Positions.TABLE_RIGHT_CHAIR]: {
        x: tableX + tableScaled * (1 - CHAIR_FRACTION) - dancerOffset,
        y: tableCenterY - dancerOffset,
        rotation: 90,
      },
    }
  }
}

export const positionManager = new PositionManager()
positionManager.recalculate(window.innerWidth, window.innerHeight)

let tickerSuppressed = false

export function suppressTicker(suppressed: boolean): void {
  tickerSuppressed = suppressed
}

export function makeTickerTimeline(numOfBeats: number): anime.AnimeTimelineInstance {
  const tickerTimeline = anime.timeline({
    duration: BEATS,
    easing: 'linear',
    autoplay: false,
  })

  for (let i = 0; i < numOfBeats; i++) {
    if (tickerSuppressed) {
      tickerTimeline.add({})
    } else {
      tickerTimeline.add({
        complete: () => {
          headerManager.tick()
        },
      })
    }
  }
  return tickerTimeline
}

export function calculateAngleAndRotation(
  state: DanceMasterState,
  startingRotation: number,
  startingPosition: Position,
  targetPosition: Position,
  direction: Direction,
  dancer: Dancer,
): { angle: number; rotation: number } {
  let targetAngle = calculateRotationToFacePosition(state, startingPosition, targetPosition, direction, dancer)
  let dancerAngle = startingRotation

  if (targetAngle === 360 && dancerAngle < 0 && dancerAngle > -180 && direction === Directions.RIGHT) {
    targetAngle = 0
  }
  if (targetAngle === 360 && dancerAngle < 180 && dancerAngle > -360 && direction === Directions.LEFT) {
    targetAngle = -360
  }

  if (targetAngle < dancerAngle && direction === Directions.RIGHT) {
    targetAngle += 360
  }
  if (dancerAngle < targetAngle && direction === Directions.LEFT) {
    dancerAngle += 360
  }

  let difference = targetAngle - dancerAngle
  if (difference < 0 && direction === Directions.RIGHT) {
    difference += 360
  }

  return {
    angle: targetAngle,
    rotation: startingRotation + difference,
  }
}

export function calculateRotation(
  state: DanceMasterState,
  dancer: Dancer,
  nextPositionName: Position,
  direction: Direction,
): number {
  const currentRotation = dancer.currentPose.rotation
  const nextRotation = positionManager.get(state.formation, nextPositionName).rotation
  let difference = Math.abs(nextRotation - currentRotation) % 360
  if (difference > 180) {
    difference = 360 - difference
  }
  return direction === Directions.RIGHT ? currentRotation - difference : currentRotation + difference
}

function calculateRotationToFacePosition(
  state: DanceMasterState,
  startingPositionName: Position,
  targetPositionName: Position,
  direction: Direction,
  dancer: Dancer,
): number {
  const dancerTransform = dancer.getTranslation()
  const startingPosition =
    startingPositionName === Positions.OUT_OF_POSITION
      ? {
          x: dancerTransform.x + positionManager.get(state.formation, dancer.role).x,
          y: dancerTransform.y + positionManager.get(state.formation, dancer.role).y,
        }
      : positionManager.get(state.formation, startingPositionName)
  const targetPosition = positionManager.get(state.formation, targetPositionName)

  return calculateRotationFromPositions(startingPosition, targetPosition, direction)
}

function calculateRotationFromPositions(
  startingPosition: Point,
  targetPosition: Point,
  direction: Direction,
): number {
  let angle =
    ((Math.atan2(targetPosition.y - startingPosition.y, targetPosition.x - startingPosition.x) * 180) / Math.PI) + 270
  angle = angle % 360
  if (angle === 0 && direction === Directions.RIGHT) {
    angle = 360
  }

  return angle
}

function findShortestRotation(
  rotationRight: { rotation: number },
  dancer: Dancer,
  rotationLeft: { rotation: number },
  overrideTurnDirection?: Direction,
): number {
  const differenceRight = Math.abs(rotationRight.rotation - dancer.currentPose.rotation) % 360
  const differenceLeft = Math.abs(rotationLeft.rotation - dancer.currentPose.rotation) % 360

  let rotation: number
  if (differenceLeft < differenceRight) {
    rotation = rotationLeft.rotation
  } else {
    rotation = rotationRight.rotation
  }

  if (overrideTurnDirection === Directions.RIGHT) {
    rotation = rotationRight.rotation
  } else if (overrideTurnDirection === Directions.LEFT) {
    rotation = rotationLeft.rotation
  }
  return rotation
}

export function calculateShortestTurnRotation(
  dancer: Dancer,
  targetPositionName: Position,
  state: DanceMasterState,
  overrideTurnDirection?: Direction,
): number {
  const rotationRight = calculateAngleAndRotation(
    state,
    dancer.currentPose.rotation,
    dancer.currentNamedPosition,
    targetPositionName,
    Directions.RIGHT,
    dancer,
  )
  const rotationLeft = calculateAngleAndRotation(
    state,
    dancer.currentPose.rotation,
    dancer.currentNamedPosition,
    targetPositionName,
    Directions.LEFT,
    dancer,
  )

  return findShortestRotation(rotationRight, dancer, rotationLeft, overrideTurnDirection)
}

export const getInnerCirclePosition = (formation: string, position: Position): Point => {
  const normalPosition = positionManager.get(formation, position)
  const group = FormationGroups[formation][position]
  const offset = INNER_CIRCLE_OFFSET * positionManager.scaleFactor
  switch (group) {
    case 'TOP':
      return { x: normalPosition.x, y: normalPosition.y + offset }
    case 'BOTTOM':
      return { x: normalPosition.x, y: normalPosition.y - offset }
    case '1st SIDE':
      return { x: normalPosition.x - offset, y: normalPosition.y }
    case '2nd SIDE':
      return { x: normalPosition.x + offset, y: normalPosition.y }
    default:
      return { x: normalPosition.x, y: normalPosition.y }
  }
}

// Re-export for use by move submodules
export { headerManager } from '../header'
export { BEATS, DancerLayouts, Directions, EndFacing, FormationGroups, Formations, Positions, Relationships } from '../enums'
