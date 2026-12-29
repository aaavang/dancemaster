import { FormationGroups, Formations, Group, Positions } from '../../enums'
import { PLACES } from './places'
import type { Point, Pose, Position } from '../../types'

export const HEADER_OFFSET = 100
export const INNER_CIRCLE_OFFSET = 100
/** Two couples stand closer together, so the inner circle is further in to go past the ones outside */
const TWO_COUPLES_INNER_CIRCLE_OFFSET = 115

export const TABLE_SIZE = 300
export const TABLE_MARGIN = 30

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

  /** Middle of the set, measured the same way as dancer positions (by their top left corner) */
  get setCenter(): Point {
    const halfDancer = 50 * this._scaleFactor
    return { x: this._center.x - halfDancer, y: this._center.y - halfDancer }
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

    // Places are to the middle of a dancer, and positions to their top left corner
    this._formations = Object.fromEntries(
      Object.entries(PLACES).map(([formation, places]) => [
        formation,
        Object.fromEntries(Object.entries(places).map(([position, { x, y, rotation }]) => [
          position,
          { x: center.x + (x - 50) * sf, y: center.y + (y - 50) * sf, rotation },
        ])),
      ]),
    )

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

export const getInnerCirclePosition = (formation: string, position: Position): Point => {
  const normalPosition = positionManager.get(formation, position)
  const group = FormationGroups[formation][position]
  const distance = formation === Formations.TWO_FACING_TWO ? TWO_COUPLES_INNER_CIRCLE_OFFSET : INNER_CIRCLE_OFFSET
  const offset = distance * positionManager.scaleFactor
  switch (group) {
    case Group.TOP:
      return { x: normalPosition.x, y: normalPosition.y + offset }
    case Group.BOTTOM:
      return { x: normalPosition.x, y: normalPosition.y - offset }
    case Group.FIRST_SIDE:
      return { x: normalPosition.x - offset, y: normalPosition.y }
    case Group.SECOND_SIDE:
      return { x: normalPosition.x + offset, y: normalPosition.y }
    default:
      return { x: normalPosition.x, y: normalPosition.y }
  }
}
