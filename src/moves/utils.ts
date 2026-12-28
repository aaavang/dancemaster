import anime from 'animejs'
import { headerManager } from '../header'
import {
  BEATS,
  FormationGroups,
  Formations,
  Group,
  Positions,
  Role,
} from '../enums'
import type { Dancer, Point, Position, Pose, RoleName } from '../types'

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

/** Whether a dancer takes part in a move for leads, follows or everyone. A lead is a lead wherever they stand. */
export function isActive(dancer: Dancer, whosActive: RoleName): boolean {
  switch (whosActive) {
    case Role.ALL:
      return true
    case Role.LEAD:
      return dancer.role.endsWith('-lead')
    case Role.FOLLOW:
      return dancer.role.endsWith('-follow')
    default:
      throw new Error(`invalid role ${whosActive}`)
  }
}

export const getInnerCirclePosition = (formation: string, position: Position): Point => {
  const normalPosition = positionManager.get(formation, position)
  const group = FormationGroups[formation][position]
  const offset = INNER_CIRCLE_OFFSET * positionManager.scaleFactor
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

// Re-export for use by move submodules
export { headerManager } from '../header'
export {
  BEATS,
  DancerLayouts,
  Directions,
  Easings,
  EndFacing,
  FormationGroups,
  Formations,
  Group,
  Pivots,
  Positions,
  Relationships,
  Role,
  StepDirections,
  Turns,
} from '../enums'
