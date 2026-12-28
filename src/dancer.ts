import { FormationGroups, Positions } from './enums'
import type { Direction, Formation, GroupName, Point, Pose, Position } from './types'
import { Directions } from './enums'
import type { PositionManager } from './moves/utils'

export const DANCER_NAMES = [
  'Alex', 'Davin', 'Emmalee', 'Justin', 'Grace', 'Danielle', 'Sam', 'Katie',
  'Paul', 'Stephen', 'Sharon', 'Amy', 'Ed', 'Elaine', 'Elvira', 'Hailey',
  'Gaby', 'Dawn', 'Tim', 'Liam', 'Emma', 'Noah', 'Olivia', 'Aiden', 'Sophia',
  'Mason', 'Isabella', 'Lucas', 'Mia', 'Ethan', 'Amelia', 'James', 'Harper',
  'Benjamin', 'Evelyn', 'Elijah', 'Charlotte', 'William', 'Abigail', 'Alexander',
  'Ella', 'Henry', 'Chloe', 'Sebastian', 'Madison', 'Jackson', 'Scarlett',
  'Mateo', 'Aria', 'Daniel', 'Grace', 'Matthew', 'Zoe', 'Joseph', 'Riley',
  'David', 'Lily', 'Samuel', 'Avery', 'David', 'Victoria', 'John', 'Camila',
  'Gabriel', 'Penelope', 'Carter', 'Layla', 'Owen', 'Mila', 'Wyatt', 'Ellie', 'Jack',
]

export const POOL_COLORS = [
  'red', 'blue', 'green', 'yellow', 'purple', 'orange',
  'pink', 'brown',
]

export class Dancer {
  stableId: string
  name: string
  color: string
  elem: HTMLDivElement
  role: Position
  targetId: string
  arrowId: string
  arrowElem: HTMLDivElement
  position: Pose
  currentNamedPosition: Position
  group: GroupName
  currentPose: Pose
  facingPartner: boolean
  turnedAround: boolean

  private positionManager: PositionManager
  private labelElem: HTMLDivElement

  constructor(
    stableId: string,
    color: string,
    danceFloor: HTMLDivElement,
    positionManager: PositionManager,
  ) {
    this.stableId = stableId
    this.positionManager = positionManager

    this.name = DANCER_NAMES[Math.floor(Math.random() * DANCER_NAMES.length)]
    this.color = color
    this.role = Positions.OUT_OF_POSITION
    this.targetId = `#${stableId}`
    this.arrowId = `#arrow-${stableId}`
    this.currentNamedPosition = Positions.OUT_OF_POSITION
    this.group = '' as GroupName
    this.facingPartner = false
    this.turnedAround = false
    this.position = { x: -200, y: -200, rotation: 0 }
    this.currentPose = { x: 0, y: 0, rotation: 0 }

    const dancerElem = document.createElement('div')
    dancerElem.id = stableId
    dancerElem.classList.add('dancer')
    dancerElem.style.left = '-200px'
    dancerElem.style.top = '-200px'

    const label = document.createElement('div')
    label.classList.add('label')
    label.innerHTML = this.name
    dancerElem.appendChild(label)
    this.labelElem = label

    const arrow = document.createElement('div')
    arrow.classList.add('arrow')
    arrow.id = `arrow-${stableId}`
    arrow.innerHTML = '\u2193'
    arrow.style.backgroundColor = color
    arrow.style.transform = 'rotate(0deg)'
    dancerElem.appendChild(arrow)

    this.elem = dancerElem
    this.arrowElem = arrow

    danceFloor.appendChild(dancerElem)
  }

  assignRole(formation: Formation, role: Position): void {
    this.role = role
    this.currentNamedPosition = role
    this.group = (FormationGroups[formation]?.[role] || '') as GroupName
    this.facingPartner = false
    this.turnedAround = false

    // Update DOM ids to match role (move system targets by role id)
    this.elem.id = role
    this.arrowElem.id = `arrow-${role}`
    this.targetId = `#${role}`
    this.arrowId = `#arrow-${role}`

    // Update position data (positionManager.get handles both formation and chair positions)
    const pos = this.positionManager.get(formation, role)
    this.position = pos
    this.currentPose = { x: 0, y: 0, rotation: pos.rotation }

    this.labelElem.innerHTML = this.isSeated ? this.name : `${this.name} <br/> ${role}`
  }

  get isSeated(): boolean {
    return this.role.startsWith('table-')
  }

  unassign(): void {
    this.role = Positions.OUT_OF_POSITION
    this.currentNamedPosition = Positions.OUT_OF_POSITION
    this.group = '' as GroupName
    this.facingPartner = false
    this.turnedAround = false

    this.elem.id = this.stableId
    this.arrowElem.id = `arrow-${this.stableId}`
    this.targetId = `#${this.stableId}`
    this.arrowId = `#arrow-${this.stableId}`

    this.labelElem.innerHTML = this.name
  }

  /** Bake current CSS transform into left/top so we can animate from the visual position */
  snapToVisualPosition(): void {
    const translation = this.getTranslation()
    const currentLeft = parseFloat(this.elem.style.left) || 0
    const currentTop = parseFloat(this.elem.style.top) || 0
    this.elem.style.left = `${currentLeft + translation.x}px`
    this.elem.style.top = `${currentTop + translation.y}px`
    this.elem.style.transform = ''
    this.currentPose = { x: 0, y: 0, rotation: this.currentPose.rotation }
  }

  /** The angle the arrow is currently drawn at, which may be outside 0-360 */
  get arrowAngle(): number {
    const match = this.arrowElem.style.transform.match(/rotate\(([^)]+)deg\)/)
    return match ? parseFloat(match[1]) : 0
  }

  normalizeRotation(): void {
    // Drop floating point noise, so 89.99999999 doesn't slowly become 89
    const rounded = Math.round(this.arrowAngle * 1000) / 1000
    const rotation = ((rounded % 360) + 360) % 360
    this.arrowElem.style.transform = `rotate(${rotation}deg)`
    this.currentPose.rotation = rotation
  }

  getFacingDirection(): Direction {
    const match = this.arrowElem.style.transform.match(/rotate\((.+)deg\)/)
    let rotation = parseInt(match![1])
    rotation = rotation % 360
    if (rotation < 0) {
      rotation += 360
    }
    if (rotation >= 46 && rotation < 135) {
      return Directions.LEFT
    } else if (rotation >= 135 && rotation < 225) {
      return Directions.UP
    } else if (rotation >= 225 && rotation < 315) {
      return Directions.RIGHT
    } else {
      return Directions.DOWN
    }
  }

  getTranslation(): Point {
    const style = window.getComputedStyle(this.elem)
    const transform = style.transform

    if (transform === 'none' || !transform) {
      return { x: 0, y: 0 }
    }

    const matrixMatch = transform.match(/matrix.*\((.+)\)/)

    if (matrixMatch) {
      const values = matrixMatch[1].split(', ').map(parseFloat)

      if (transform.startsWith('matrix3d')) {
        return { x: values[12], y: values[13] }
      } else {
        return { x: values[4], y: values[5] }
      }
    }

    return { x: 0, y: 0 }
  }

  remove(): void {
    this.elem.remove()
  }

  adjustPosition(formation: Formation): void {
    const position = this.positionManager.get(formation, this.role)
    this.elem.style.left = `${position.x}px`
    this.elem.style.top = `${position.y}px`
  }

  reset(formation: Formation): void {
    const pos = this.positionManager.get(formation, this.role)
    this.elem.style.left = `${pos.x}px`
    this.elem.style.top = `${pos.y}px`
    this.elem.style.transform = `rotate(${pos.rotation}deg)`
    this.currentNamedPosition = this.role
    this.currentPose = {
      x: 0,
      y: 0,
      rotation: pos.rotation,
    }
    this.facingPartner = false
    this.turnedAround = false
  }
}
