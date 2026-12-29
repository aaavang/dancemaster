import { danceMonitor } from './danceMonitor'
import { getMoveFormation, getMoveTraits, goHome, mingle, positionManager } from './moves'
import { stopAnimations } from './playback'
import { DancerLayouts, Directions, Formations, Positions, Relationships } from './enums'
import { Dancer, POOL_COLORS } from './dancer'
import type { HeaderManager } from './header'
import type { DanceMasterInstance, DanceMasterState, Direction, Formation, MoveFunction, Position, Relationship } from './types'

const CHAIR_SEATS = [
  Positions.TABLE_TOP_CHAIR,
  Positions.TABLE_RIGHT_CHAIR,
  Positions.TABLE_BOTTOM_CHAIR,
  Positions.TABLE_LEFT_CHAIR,
] as const

const FORMATION_ROLES: Record<string, Position[]> = {
  [Formations.EIGHT_HAND_SQUARE]: [
    Positions.FIRST_TOP_LEAD,
    Positions.FIRST_TOP_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.FIRST_SIDE_LEAD,
    Positions.FIRST_SIDE_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
  ],
  [Formations.TWO_FACING_TWO]: [
    Positions.FIRST_TOP_LEAD,
    Positions.FIRST_TOP_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
  ],
}

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export class DanceMaster implements DanceMasterInstance {
  state: DanceMasterState
  mingling: boolean
  minglingTimelinesPromise: Promise<unknown[]> | null
  moveSet: MoveFunction[]
  danceFloor: HTMLDivElement
  pool: Dancer[]
  private headerManager: HeaderManager

  constructor(options: { formation: Formation; danceFloor: HTMLDivElement; headerManager: HeaderManager }) {
    this.state = {
      formation: options.formation,
      dancers: {},
    }

    this.mingling = false
    this.minglingTimelinesPromise = null
    this.moveSet = []

    this.danceFloor = options.danceFloor
    this.headerManager = options.headerManager

    const centerElem = document.createElement('div')
    centerElem.id = 'center-point'
    this.danceFloor.appendChild(centerElem)
    centerElem.style.left = `${positionManager.center.x - 5}px`
    centerElem.style.top = `${positionManager.center.y - 5}px`

    // Create the full pool of dancers
    this.pool = POOL_COLORS.map((color, i) =>
      new Dancer(`dancer-${i}`, color, this.danceFloor, positionManager),
    )

    // Assign initial formation (snap placement, no animation)
    this.assignDancersToFormation(options.formation, shuffle(this.pool))
  }

  /** Put everyone on their spots without animating them. The first dancers get the formation's roles in order. */
  private assignDancersToFormation(formation: Formation, dancers: Dancer[]): void {
    const roles = FORMATION_ROLES[formation]
    if (!roles) throw new Error('invalid formation')

    this.state.formation = formation
    this.state.dancers = {}

    const active = dancers.slice(0, roles.length)
    const inactive = dancers.slice(roles.length)

    for (let i = 0; i < roles.length; i++) {
      const dancer = active[i]
      dancer.assignRole(formation, roles[i])
      this.state.dancers[roles[i]] = dancer
      const pos = positionManager.get(formation, roles[i])
      dancer.elem.style.left = `${pos.x}px`
      dancer.elem.style.top = `${pos.y}px`
      dancer.elem.style.transform = ''
      dancer.arrowElem.style.transform = `rotate(${pos.rotation}deg)`
    }

    inactive.forEach((dancer, i) => {
      const chairRole = CHAIR_SEATS[i % CHAIR_SEATS.length]
      dancer.assignRole(formation, chairRole)
      const pos = positionManager.getChair(chairRole)
      dancer.elem.style.left = `${pos.x}px`
      dancer.elem.style.top = `${pos.y}px`
      dancer.elem.style.transform = ''
      dancer.arrowElem.style.transform = `rotate(${pos.rotation}deg)`
    })
  }

  /** Call off whatever is being danced and put everyone home at once, with the same dancer in each place every time */
  restart(formation: Formation = this.state.formation): void {
    stopAnimations()
    danceMonitor.abandonAll()
    this.headerManager.reset()
    this.mingling = false
    this.minglingTimelinesPromise = null
    this.assignDancersToFormation(formation, this.pool)
    this.adjustPositions()
  }

  async transitionToFormation(formation: Formation): Promise<void> {
    const roles = FORMATION_ROLES[formation]
    if (!roles) throw new Error('invalid formation')

    // Stop mingling if needed
    if (this.mingling) {
      this.mingling = false
      await this.minglingTimelinesPromise
    }

    // Normalize rotations before snapshotting so saved values are clean
    for (const dancer of this.pool) {
      dancer.normalizeRotation()
    }

    // Snapshot each dancer's current visual position (bake transforms into left/top)
    for (const dancer of this.pool) {
      dancer.snapToVisualPosition()
    }
    const visualStates = new Map(
      this.pool.map((d) => [d, {
        left: parseFloat(d.elem.style.left) || 0,
        top: parseFloat(d.elem.style.top) || 0,
        rotation: d.currentPose.rotation,
      }]),
    )

    // Unassign everyone
    for (const dancer of this.pool) {
      dancer.unassign()
    }

    // Randomly pick dancers and assign new roles
    const shuffled = shuffle(this.pool)
    const active = shuffled.slice(0, roles.length)
    const inactive = shuffled.slice(roles.length)

    this.state.formation = formation
    this.state.dancers = {}

    // Assign formation roles to active dancers
    for (let i = 0; i < roles.length; i++) {
      active[i].assignRole(formation, roles[i])
      this.state.dancers[roles[i]] = active[i]
    }

    // Assign chair roles to inactive dancers
    inactive.forEach((dancer, i) => {
      const chairRole = CHAIR_SEATS[i % CHAIR_SEATS.length]
      dancer.assignRole(formation, chairRole)
      this.state.dancers[chairRole as string] = dancer
    })

    // Position each dancer at their new home with a translate offset
    // so they visually stay at their old position. goHome will animate the offset to 0.
    for (const dancer of this.pool) {
      const old = visualStates.get(dancer)!
      const newHome = dancer.position

      dancer.elem.style.left = `${newHome.x}px`
      dancer.elem.style.top = `${newHome.y}px`

      const offsetX = old.left - newHome.x
      const offsetY = old.top - newHome.y
      dancer.elem.style.transform = `translateX(${offsetX}px) translateY(${offsetY}px)`
      dancer.currentPose = { x: offsetX, y: offsetY, rotation: old.rotation }
      dancer.arrowElem.style.transform = `rotate(${old.rotation}deg)`
      dancer.currentNamedPosition = Positions.OUT_OF_POSITION
    }

    // goHome animates everyone to their role position
    await goHome()

    // Remove inactive dancers from state.dancers so moves don't affect them
    for (const seat of CHAIR_SEATS) {
      delete this.state.dancers[seat as string]
    }
  }

  async runMove(move: MoveFunction): Promise<void> {
    if (this.mingling && move !== mingle) {
      this.mingling = false
      this.headerManager.update('Stop Mingling')
      await this.minglingTimelinesPromise
      await goHome()
    }
    try {
      await this.performMove(move)
    } catch (e) {
      console.error(e)
      this.headerManager.update((e as Error).message)
      setTimeout(() => {
        this.headerManager.clear()
      }, 2000)
    }
  }

  /** Dance one move. Both the move buttons and full dances go through here, so they behave the same. */
  async performMove(move: MoveFunction, label?: string): Promise<void> {
    const getSpot = (position: Position) => positionManager.get(this.state.formation, position)
    const moveName = move.name || 'unnamed move'
    const formation = getMoveFormation(move)
    if (formation && formation !== this.state.formation) throw new Error(`${moveName} is danced in ${formation}`)
    const session = danceMonitor.beginMove(
      label ? `${label} ${moveName}` : moveName,
      Object.values(this.state.dancers),
      getMoveTraits(move),
      getSpot,
    )
    try {
      await move()
      danceMonitor.endMove(session, getSpot)
    } finally {
      danceMonitor.abandonMove(session)
      this.normalizeDancerRotations()
    }
  }

  async run(): Promise<void> {
    for (const move of this.moveSet) {
      await this.performMove(move)
    }
    this.headerManager.update('Done')
  }

  normalizeDancerRotations(): void {
    for (const dancer of Object.values(this.state.dancers)) {
      dancer.normalizeRotation()
    }
  }

  clear(): void {
    this.state.dancers = {}
  }

  adjustPositions(): void {
    // Adjust active dancers
    for (const dancer of Object.values(this.state.dancers)) {
      dancer.adjustPosition(this.state.formation)
    }

    // Adjust inactive dancers at chairs
    const activeDancers = new Set(Object.values(this.state.dancers))
    for (const dancer of this.pool) {
      if (activeDancers.has(dancer)) continue
      if (dancer.isSeated) {
        const pos = positionManager.getChair(dancer.role)
        dancer.elem.style.left = `${pos.x}px`
        dancer.elem.style.top = `${pos.y}px`
      }
    }

    const centerElem = document.getElementById('center-point')!
    centerElem.style.left = `${positionManager.center.x - 5}px`
    centerElem.style.top = `${positionManager.center.y - 5}px`
  }

  async reset(): Promise<void> {
    for (const dancer of Object.values(this.state.dancers)) {
      dancer.reset(this.state.formation)
    }
  }

  getNextPositionNameOfSameRole(direction: Direction, role: Position): Position {
    switch (this.state.formation) {
      case Formations.TWO_FACING_TWO:
      case Formations.EIGHT_HAND_SQUARE: {
        const layout = DancerLayouts[this.state.formation]
        const positionIndex = layout.indexOf(role)
        const numberOfPositions = layout.length
        let nextIndex =
          (direction === Directions.RIGHT ? positionIndex + 2 : positionIndex - 2) % numberOfPositions
        nextIndex = ((nextIndex % numberOfPositions) + numberOfPositions) % numberOfPositions
        return layout[nextIndex]
      }
      default:
        throw new Error('invalid formation')
    }
  }

  getNextPosition(direction: Direction, role: Position): Position {
    switch (this.state.formation) {
      case Formations.TWO_FACING_TWO:
      case Formations.EIGHT_HAND_SQUARE: {
        const layout = DancerLayouts[this.state.formation]
        const positionIndex = layout.indexOf(role)
        const numberOfPositions = layout.length
        let nextIndex =
          (direction === Directions.RIGHT ? positionIndex + 1 : positionIndex - 1) % numberOfPositions
        nextIndex = ((nextIndex % numberOfPositions) + numberOfPositions) % numberOfPositions
        return layout[nextIndex]
      }
      default:
        throw new Error('invalid formation')
    }
  }

  isLead(role: Position): boolean {
    switch (this.state.formation) {
      case Formations.TWO_FACING_TWO:
      case Formations.EIGHT_HAND_SQUARE: {
        const layout = DancerLayouts[this.state.formation]
        return layout.indexOf(role) % 2 === 0
      }
      default:
        throw new Error('invalid formation')
    }
  }

  getPositionNameFromRelationship(currentPosition: Position, targetRelationship: Relationship): Position {
    const layout = DancerLayouts[this.state.formation]
    const positionIndex = layout.indexOf(currentPosition)
    const numberOfPositions = layout.length
    const isLead = positionIndex % 2 === 0
    let nextIndex: number
    switch (this.state.formation) {
      case Formations.TWO_FACING_TWO:
      case Formations.EIGHT_HAND_SQUARE:
        switch (targetRelationship) {
          case Relationships.PARTNER:
            nextIndex = isLead ? positionIndex + 1 : positionIndex - 1
            break
          case Relationships.CORNER:
            nextIndex = isLead ? positionIndex - 1 : positionIndex + 1
            break
          case Relationships.CONTRARY:
            if (this.state.formation === Formations.EIGHT_HAND_SQUARE) {
              // Each half of the layout is a pair of contrary couples
              nextIndex = positionIndex < 4 ? 3 - positionIndex : 11 - positionIndex
              break
            }
          // With only two couples, the contrary one is the one opposite
          case Relationships.OPPOSITE:
            nextIndex = isLead ? positionIndex - 3 : positionIndex + 3
            break
          default:
            throw new Error('invalid relationship')
        }
        break
      default:
        throw new Error('invalid formation')
    }
    nextIndex = ((nextIndex % numberOfPositions) + numberOfPositions) % numberOfPositions
    return layout[nextIndex]
  }
}
